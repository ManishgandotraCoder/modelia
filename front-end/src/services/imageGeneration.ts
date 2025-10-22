import { apiClient } from '../utils/api';
import type {
    ImageGenerationRequest,
    ImageGenerationResponse,
    GenerationError,
    ApiResponse,
    GenerationsResponse
} from '../types/api';

class ImageGenerationService {
    private abortController: AbortController | null = null;

    // Simulate 20% model overloaded errors
    private shouldSimulateError(): boolean {
        return Math.random() < 0.2;
    }

    async generateImage(request: ImageGenerationRequest): Promise<ImageGenerationResponse> {
        // Simulate model overloaded error
        if (this.shouldSimulateError()) {
            const error: GenerationError = {
                message: "Model is currently overloaded. Please try again in a moment.",
                code: 'MODEL_OVERLOADED',
                retryable: true
            };
            throw error;
        }

        // Create form data for file upload
        const formData = new FormData();
        formData.append('image', request.image);
        formData.append('prompt', request.prompt);
        formData.append('style', request.style);

        // Create abort controller for this request
        this.abortController = new AbortController();

        try {
            const response = await apiClient.post<ImageGenerationResponse>(
                '/image/generate',
                formData,
                {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                    },
                    signal: this.abortController.signal,
                    timeout: 30000, // 30 second timeout for generation
                }
            );

            return response.data;
        } catch (error: any) {
            if (error.name === 'AbortError') {
                throw new Error('Generation cancelled by user');
            }

            // Handle different error types
            if (error.message?.includes('overloaded')) {
                const generationError: GenerationError = {
                    message: error.message,
                    code: 'MODEL_OVERLOADED',
                    retryable: true
                };
                throw generationError;
            }

            const generationError: GenerationError = {
                message: error.message || 'Generation failed. Please try again.',
                code: 'GENERATION_FAILED',
                retryable: true
            };
            throw generationError;
        }
    }

    async getGenerations(limit: number = 5, offset: number = 0): Promise<GenerationsResponse> {
        try {
            const response = await apiClient.get<ApiResponse<GenerationsResponse>>(`/image/generations?limit=${limit}&offset=${offset}`);
            return response.data;
        } catch (error: any) {
            console.error('Failed to fetch generations:', error);
            return {
                generations: [],
                pagination: {
                    total: 0,
                    page: 1,
                    limit: 5,
                    totalPages: 0,
                    hasNext: false,
                    hasPrevious: false
                }
            };
        }
    }

    abortGeneration(): void {
        if (this.abortController) {
            this.abortController.abort();
            this.abortController = null;
        }
    }

    // Utility function to validate image file
    validateImageFile(file: File): { valid: boolean; error?: string } {
        const maxSize = 10 * 1024 * 1024; // 10MB
        const allowedTypes = ['image/jpeg', 'image/png'];

        if (file.size > maxSize) {
            return {
                valid: false,
                error: 'Image size must be less than 10MB'
            };
        }

        if (!allowedTypes.includes(file.type)) {
            return {
                valid: false,
                error: 'Only JPEG and PNG images are allowed'
            };
        }

        return { valid: true };
    }

    // Utility function to create image preview URL
    createImagePreview(file: File): string {
        return URL.createObjectURL(file);
    }

    // Utility function to revoke preview URL
    revokeImagePreview(url: string): void {
        URL.revokeObjectURL(url);
    }
}

export const imageGenerationService = new ImageGenerationService();
export default imageGenerationService;
