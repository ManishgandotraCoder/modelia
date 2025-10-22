import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useImageGeneration } from '../../hooks/useGenerate';
import { createMockFile, mockImageGenerationService } from '../utils/test-utils';

// Mock the image generation service
vi.mock('../../services/imageGeneration', () => ({
    imageGenerationService: {
        validateImageFile: vi.fn(),
        createImagePreview: vi.fn(),
        revokeImagePreview: vi.fn(),
        generateImage: vi.fn(),
        abortGeneration: vi.fn(),
        getGenerations: vi.fn()
    }
}));

describe('useImageGeneration Hook', () => {
    let mockService: any;

    beforeEach(async () => {
        vi.clearAllMocks();

        // Get the mocked service
        const imageGenerationModule = await import('../../services/imageGeneration');
        mockService = imageGenerationModule.imageGenerationService;

        // Reset mock implementations
        mockService.validateImageFile.mockReturnValue({ valid: true });
        mockService.createImagePreview.mockReturnValue('mock-preview-url');
        mockService.generateImage.mockResolvedValue({
            id: 'gen-123',
            imageUrl: 'https://example.com/image.jpg',
            prompt: 'Test prompt',
            style: 'realistic',
            createdAt: '2023-01-01T00:00:00Z',
            status: 'completed'
        });
        mockService.getGenerations.mockResolvedValue({
            generations: [],
            pagination: {
                total: 0,
                limit: 5,
                offset: 0,
                hasNext: false,
                hasPrevious: false
            }
        });
    });

    it('should initialize with default values', () => {
        const { result } = renderHook(() => useImageGeneration());

        expect(result.current.isGenerating).toBe(false);
        expect(result.current.isAborted).toBe(false);
        expect(result.current.error).toBeNull();
        expect(result.current.retryCount).toBe(0);
        expect(result.current.currentGeneration).toBeNull();
        expect(result.current.pastGenerations).toEqual([]);
        expect(result.current.selectedImage).toBeNull();
        expect(result.current.imagePreview).toBeNull();
        expect(result.current.prompt).toBe('');
        expect(result.current.style).toBe('realistic');
    });

    it('should set selected image and create preview', () => {
        const { result } = renderHook(() => useImageGeneration());
        const mockFile = createMockFile();

        act(() => {
            result.current.setSelectedImage(mockFile);
        });

        expect(result.current.selectedImage).toBe(mockFile);
        expect(result.current.imagePreview).toBe('mock-preview-url');
        expect(mockService.validateImageFile).toHaveBeenCalledWith(mockFile);
        expect(mockService.createImagePreview).toHaveBeenCalledWith(mockFile);
    });

    it('should handle invalid image file', () => {
        const { result } = renderHook(() => useImageGeneration());
        const mockFile = createMockFile();

        mockService.validateImageFile.mockReturnValue({
            valid: false,
            error: 'File too large'
        });

        act(() => {
            result.current.setSelectedImage(mockFile);
        });

        expect(result.current.selectedImage).toBeNull();
        expect(result.current.error).toEqual({
            message: 'File too large',
            code: 'GENERATION_FAILED',
            retryable: false
        });
    });

    it('should clear image preview when setting new image', () => {
        const { result } = renderHook(() => useImageGeneration());
        const mockFile1 = createMockFile('test1.jpg');
        const mockFile2 = createMockFile('test2.jpg');

        // Set first image
        act(() => {
            result.current.setSelectedImage(mockFile1);
        });

        expect(result.current.imagePreview).toBe('mock-preview-url');

        // Set second image
        act(() => {
            result.current.setSelectedImage(mockFile2);
        });

        expect(mockService.revokeImagePreview).toHaveBeenCalledWith('mock-preview-url');
    });

    it('should update prompt', () => {
        const { result } = renderHook(() => useImageGeneration());

        act(() => {
            result.current.setPrompt('New prompt');
        });

        expect(result.current.prompt).toBe('New prompt');
    });

    it('should update style', () => {
        const { result } = renderHook(() => useImageGeneration());

        act(() => {
            result.current.setStyle('artistic');
        });

        expect(result.current.style).toBe('artistic');
    });

    it('should generate image successfully', async () => {
        const { result } = renderHook(() => useImageGeneration());
        const mockFile = createMockFile();

        // Set up state
        act(() => {
            result.current.setSelectedImage(mockFile);
            result.current.setPrompt('Test prompt');
            result.current.setStyle('realistic');
        });

        // Generate image
        await act(async () => {
            await result.current.generateImage();
        });

        expect(result.current.isGenerating).toBe(false);
        expect(result.current.currentGeneration).toEqual({
            id: 'gen-123',
            imageUrl: 'https://example.com/image.jpg',
            prompt: 'Test prompt',
            style: 'realistic',
            createdAt: '2023-01-01T00:00:00Z',
            status: 'completed'
        });
        expect(result.current.retryCount).toBe(0);
        expect(mockService.generateImage).toHaveBeenCalledWith({
            image: mockFile,
            prompt: 'Test prompt',
            style: 'realistic'
        });
    });

    it('should handle generation error', async () => {
        const { result } = renderHook(() => useImageGeneration());
        const mockFile = createMockFile();
        const mockError = new Error('Model overloaded');

        mockService.generateImage.mockRejectedValue(mockError);

        // Set up state
        act(() => {
            result.current.setSelectedImage(mockFile);
            result.current.setPrompt('Test prompt');
        });

        // Generate image
        await act(async () => {
            await result.current.generateImage();
        });

        expect(result.current.isGenerating).toBe(false);
        expect(result.current.error).toBe(mockError);
    });

    it('should handle generation cancellation', async () => {
        const { result } = renderHook(() => useImageGeneration());
        const mockFile = createMockFile();
        const cancelError = new Error('Generation cancelled by user');

        mockService.generateImage.mockRejectedValue(cancelError);

        // Set up state
        act(() => {
            result.current.setSelectedImage(mockFile);
            result.current.setPrompt('Test prompt');
        });

        // Generate image
        await act(async () => {
            await result.current.generateImage();
        });

        expect(result.current.isGenerating).toBe(false);
        expect(result.current.isAborted).toBe(true);
        expect(result.current.error).toBeNull();
    });

    it('should abort generation', () => {
        const { result } = renderHook(() => useImageGeneration());

        act(() => {
            result.current.abortGeneration();
        });

        expect(result.current.isGenerating).toBe(false);
        expect(result.current.isAborted).toBe(true);
        expect(mockService.abortGeneration).toHaveBeenCalled();
    });

    it('should retry generation', async () => {
        const { result } = renderHook(() => useImageGeneration());
        const mockFile = createMockFile();

        // Set up state
        act(() => {
            result.current.setSelectedImage(mockFile);
            result.current.setPrompt('Test prompt');
            result.current.setStyle('realistic');
        });

        // First call to generateImage should fail
        mockService.generateImage.mockRejectedValueOnce(new Error('Test error'));

        // Generate image first time (this will fail)
        await act(async () => {
            await result.current.generateImage();
        });

        // Verify error is set
        expect(result.current.error).toBeTruthy();

        // Reset the mock to succeed on retry
        mockService.generateImage.mockResolvedValueOnce({
            id: 'gen-123',
            imageUrl: 'https://example.com/image.jpg',
            prompt: 'Test prompt',
            style: 'realistic',
            createdAt: '2023-01-01T00:00:00Z',
            status: 'completed'
        });

        // Now retry (this should increment retryCount to 1)
        await act(async () => {
            await result.current.retryGeneration();
        });

        // After successful retry, retryCount should be reset to 0
        expect(result.current.retryCount).toBe(0);
        expect(mockService.generateImage).toHaveBeenCalledTimes(2);
    });

    it('should not retry when max retries reached', async () => {
        const { result } = renderHook(() => useImageGeneration());
        const mockFile = createMockFile();

        // Set up state
        act(() => {
            result.current.setSelectedImage(mockFile);
            result.current.setPrompt('Test prompt');
            result.current.setStyle('realistic');
        });

        // Set retry count to max
        act(() => {
            // Manually set retry count by calling retryGeneration multiple times
            for (let i = 0; i < 3; i++) {
                result.current.retryGeneration();
            }
        });

        // Now try to retry again (should hit max retries)
        await act(async () => {
            await result.current.retryGeneration();
        });

        expect(result.current.error).toEqual({
            message: 'Maximum retry attempts reached. Please try again later.',
            code: 'GENERATION_FAILED',
            retryable: false
        });
    });

    it('should load past generations', async () => {
        const { result } = renderHook(() => useImageGeneration());

        const mockGenerations = [
            {
                id: 'gen-1',
                imageUrl: 'https://example.com/image1.jpg',
                thumbnailUrl: 'https://example.com/thumb1.jpg',
                prompt: 'Test prompt 1',
                style: 'realistic',
                createdAt: '2023-01-01T00:00:00Z'
            }
        ];

        mockService.getGenerations.mockResolvedValue({
            generations: mockGenerations,
            pagination: {
                total: 1,
                limit: 5,
                offset: 0,
                hasNext: false,
                hasPrevious: false
            }
        });

        await act(async () => {
            await result.current.loadPastGenerations();
        });

        expect(result.current.pastGenerations).toEqual(mockGenerations);
        expect(result.current.pagination).toEqual({
            total: 1,
            limit: 5,
            offset: 0,
            hasNext: false,
            hasPrevious: false
        });
        expect(mockService.getGenerations).toHaveBeenCalledWith(5, 0);
    });

    it('should restore generation', () => {
        const { result } = renderHook(() => useImageGeneration());
        const mockGeneration = {
            id: 'gen-1',
            imageUrl: 'https://example.com/image1.jpg',
            thumbnailUrl: 'https://example.com/thumb1.jpg',
            prompt: 'Test prompt 1',
            style: 'realistic',
            createdAt: '2023-01-01T00:00:00Z'
        };

        act(() => {
            result.current.restoreGeneration(mockGeneration);
        });

        expect(result.current.prompt).toBe('Test prompt 1');
        expect(result.current.style).toBe('realistic');
        expect(result.current.currentGeneration).toEqual({
            id: 'gen-1',
            imageUrl: 'https://example.com/image1.jpg',
            prompt: 'Test prompt 1',
            style: 'realistic',
            createdAt: '2023-01-01T00:00:00Z',
            status: 'completed'
        });
    });

    it('should clear error', () => {
        const { result } = renderHook(() => useImageGeneration());

        // Set an error first by providing an invalid file
        const invalidFile = createMockFile();
        mockService.validateImageFile.mockReturnValue({
            valid: false,
            error: 'File too large'
        });

        act(() => {
            result.current.setSelectedImage(invalidFile);
        });

        expect(result.current.error).toBeTruthy();

        act(() => {
            result.current.clearError();
        });

        expect(result.current.error).toBeNull();
        expect(result.current.retryCount).toBe(0);
    });

    it('should reset all state', () => {
        const { result } = renderHook(() => useImageGeneration());

        // Set some state
        act(() => {
            result.current.setSelectedImage(createMockFile());
            result.current.setPrompt('Test prompt');
            result.current.setStyle('artistic');
        });

        act(() => {
            result.current.reset();
        });

        expect(result.current.isGenerating).toBe(false);
        expect(result.current.isAborted).toBe(false);
        expect(result.current.error).toBeNull();
        expect(result.current.retryCount).toBe(0);
        expect(result.current.currentGeneration).toBeNull();
        expect(result.current.selectedImage).toBeNull();
        expect(result.current.imagePreview).toBeNull();
        expect(result.current.prompt).toBe('');
        expect(result.current.style).toBe('realistic');
    });

    it('should not generate without image and prompt', async () => {
        const { result } = renderHook(() => useImageGeneration());

        await act(async () => {
            await result.current.generateImage();
        });

        expect(result.current.error).toEqual({
            message: 'Please select an image and enter a prompt',
            code: 'GENERATION_FAILED',
            retryable: false
        });
        expect(mockService.generateImage).not.toHaveBeenCalled();
    });
});
