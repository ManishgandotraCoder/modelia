import { useState, useCallback, useRef } from 'react';
import { imageGenerationService } from '../services/imageGeneration';
import type {
    ImageGenerationRequest,
    ImageGenerationResponse,
    PastGeneration,
    GenerationError,
    PaginationInfo
} from '../types/api';

interface UseImageGenerationReturn {
    // State
    isGenerating: boolean;
    isAborted: boolean;
    error: GenerationError | null;
    retryCount: number;
    currentGeneration: ImageGenerationResponse | null;
    pastGenerations: PastGeneration[];
    pagination: PaginationInfo | null;
    selectedImage: File | null;
    imagePreview: string | null;
    prompt: string;
    style: string;

    // Actions
    setSelectedImage: (file: File | null) => void;
    setPrompt: (prompt: string) => void;
    setStyle: (style: string) => void;
    generateImage: () => Promise<void>;
    abortGeneration: () => void;
    retryGeneration: () => Promise<void>;
    loadPastGenerations: (offset?: number) => Promise<void>;
    loadNextPage: () => Promise<void>;
    loadPreviousPage: () => Promise<void>;
    restoreGeneration: (generation: PastGeneration) => void;
    clearError: () => void;
    reset: () => void;
}

const STYLE_OPTIONS = [
    { value: 'realistic', label: 'Realistic' },
    { value: 'artistic', label: 'Artistic' },
    { value: 'cartoon', label: 'Cartoon' },
    { value: 'abstract', label: 'Abstract' },
    { value: 'vintage', label: 'Vintage' }
];

const MAX_RETRIES = 3;

export const useImageGeneration = (): UseImageGenerationReturn => {
    const [isGenerating, setIsGenerating] = useState(false);
    const [isAborted, setIsAborted] = useState(false);
    const [error, setError] = useState<GenerationError | null>(null);
    const [retryCount, setRetryCount] = useState(0);
    const [currentGeneration, setCurrentGeneration] = useState<ImageGenerationResponse | null>(null);
    const [pastGenerations, setPastGenerations] = useState<PastGeneration[]>([]);
    const [pagination, setPagination] = useState<PaginationInfo | null>(null);
    const [selectedImage, setSelectedImageState] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [prompt, setPrompt] = useState('');
    const [style, setStyle] = useState('realistic');

    const lastRequestRef = useRef<ImageGenerationRequest | null>(null);
    const currentOffsetRef = useRef<number>(0);

    const setSelectedImage = useCallback((file: File | null) => {
        // Clean up previous preview
        if (imagePreview) {
            imageGenerationService.revokeImagePreview(imagePreview);
        }

        if (file) {
            const validation = imageGenerationService.validateImageFile(file);
            if (!validation.valid) {
                setError({
                    message: validation.error || 'Invalid image file',
                    code: 'GENERATION_FAILED',
                    retryable: false
                });
                return;
            }

            const preview = imageGenerationService.createImagePreview(file);
            setImagePreview(preview);
            setSelectedImageState(file);
            setError(null);
        } else {
            setImagePreview(null);
            setSelectedImageState(null);
        }
    }, [imagePreview]);

    const generateImage = useCallback(async () => {
        if (!selectedImage || !prompt.trim()) {
            setError({
                message: 'Please select an image and enter a prompt',
                code: 'GENERATION_FAILED',
                retryable: false
            });
            return;
        }

        const request: ImageGenerationRequest = {
            image: selectedImage,
            prompt: prompt.trim(),
            style
        };

        lastRequestRef.current = request;
        setIsGenerating(true);
        setIsAborted(false);
        setError(null);

        try {
            const result = await imageGenerationService.generateImage(request);
            setCurrentGeneration(result);
            setRetryCount(0);

            // Refresh the generations list to include the new generation
            await loadPastGenerations(0); // Load first page to show the new generation
        } catch (err: any) {
            if (err.message === 'Generation cancelled by user') {
                setIsAborted(true);
            } else {
                setError(err);
            }
        } finally {
            setIsGenerating(false);
        }
    }, [selectedImage, prompt, style]);

    const abortGeneration = useCallback(() => {
        imageGenerationService.abortGeneration();
        setIsGenerating(false);
        setIsAborted(true);
    }, []);

    const retryGeneration = useCallback(async () => {
        if (retryCount >= MAX_RETRIES) {
            setError({
                message: 'Maximum retry attempts reached. Please try again later.',
                code: 'GENERATION_FAILED',
                retryable: false
            });
            return;
        }

        setRetryCount(prev => prev + 1);
        setError(null);
        await generateImage();
    }, [retryCount, generateImage]);

    const loadPastGenerations = useCallback(async (offset: number = 0) => {
        try {
            const response = await imageGenerationService.getGenerations(5, offset);
            setPastGenerations(response.generations);
            setPagination(response.pagination);
            currentOffsetRef.current = offset;
        } catch (err) {
            console.error('Failed to load past generations:', err);
        }
    }, []);

    const loadNextPage = useCallback(async () => {
        if (pagination?.hasNext) {
            const nextOffset = currentOffsetRef.current + 5;
            await loadPastGenerations(nextOffset);
        }
    }, [pagination, loadPastGenerations]);

    const loadPreviousPage = useCallback(async () => {
        if (pagination?.hasPrevious) {
            const prevOffset = Math.max(0, currentOffsetRef.current - 5);
            await loadPastGenerations(prevOffset);
        }
    }, [pagination, loadPastGenerations]);

    const restoreGeneration = useCallback((generation: PastGeneration) => {
        setPrompt(generation.prompt);
        setStyle(generation.style);
        setCurrentGeneration({
            id: generation.id,
            imageUrl: generation.imageUrl,
            prompt: generation.prompt,
            style: generation.style,
            createdAt: generation.createdAt,
            status: 'completed'
        });
    }, []);

    const clearError = useCallback(() => {
        setError(null);
        setRetryCount(0);
    }, []);

    const reset = useCallback(() => {
        setIsGenerating(false);
        setIsAborted(false);
        setError(null);
        setRetryCount(0);
        setCurrentGeneration(null);
        setSelectedImage(null);
        setImagePreview(null);
        setPrompt('');
        setStyle('realistic');
        currentOffsetRef.current = 0;
    }, []);

    return {
        // State
        isGenerating,
        isAborted,
        error,
        retryCount,
        currentGeneration,
        pastGenerations,
        pagination,
        selectedImage,
        imagePreview,
        prompt,
        style,

        // Actions
        setSelectedImage,
        setPrompt,
        setStyle,
        generateImage,
        abortGeneration,
        retryGeneration,
        loadPastGenerations,
        loadNextPage,
        loadPreviousPage,
        restoreGeneration,
        clearError,
        reset
    };
};

export { STYLE_OPTIONS, MAX_RETRIES };
export default useImageGeneration;
