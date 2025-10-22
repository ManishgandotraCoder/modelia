export interface ApiResponse<T = unknown> {
    success: boolean;
    generations?: T;
    message?: string;
    error?: string;
}

export interface ApiError {
    message: string;
    status: number;
    data?: unknown;
}

export interface PaginatedResponse<T> {
    data: T[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}

export interface PaginationInfo {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNext: boolean;
    hasPrevious: boolean;
}

export interface GenerationsResponse {
    generations: PastGeneration[];
    pagination: PaginationInfo;
}

// Image Generation Types
export interface ImageGenerationRequest {
    image: File;
    prompt: string;
    style: string;
}

export interface ImageGenerationResponse {
    id: string;
    imageUrl: string;
    prompt: string;
    style: string;
    createdAt: string;
    status: 'completed' | 'processing' | 'failed';
}

export interface PastGeneration {
    id: string;
    imageUrl: string;
    thumbnailUrl: string;
    prompt: string;
    style: string;
    createdAt: string;
}

export interface GenerationError {
    message: string;
    code: 'MODEL_OVERLOADED' | 'GENERATION_FAILED' | 'NETWORK_ERROR';
    retryable: boolean;
}
