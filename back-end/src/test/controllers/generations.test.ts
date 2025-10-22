import request from 'supertest';
import { app } from '../../app';
import { imageGenerationService } from '../../services/imageGeneration.service';

// Mock the image generation service
jest.mock('../../services/imageGeneration.service');

describe('Image Generation Controller', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('POST /api/image/generate', () => {
        const mockUser = {
            id: 'user-123',
            email: 'test@example.com',
            role: 'user'
        };

        const validGenerationData = {
            prompt: 'A beautiful sunset over mountains',
            style: 'realistic'
        };

        it('should generate image successfully', async () => {
            const mockResult = {
                id: 'gen-123',
                imageUrl: 'https://example.com/generated-image.jpg',
                prompt: validGenerationData.prompt,
                style: validGenerationData.style,
                createdAt: new Date().toISOString(),
                status: 'completed'
            };

            (imageGenerationService.generateImage as jest.Mock).mockResolvedValue(mockResult);

            const response = await request(app)
                .post('/api/image/generate')
                .set('Authorization', 'Bearer mock-jwt-token')
                .field('prompt', validGenerationData.prompt)
                .field('style', validGenerationData.style)
                .attach('image', Buffer.from('fake-image-data'), 'test.jpg')
                .expect(200);

            expect(response.body).toEqual({
                success: true,
                data: mockResult
            });

            expect(imageGenerationService.generateImage).toHaveBeenCalledWith('mock-user-id', {
                prompt: validGenerationData.prompt,
                style: validGenerationData.style
            });
        });

        it('should return 400 when no image file provided', async () => {
            const response = await request(app)
                .post('/api/image/generate')
                .set('Authorization', 'Bearer mock-jwt-token')
                .field('prompt', validGenerationData.prompt)
                .field('style', validGenerationData.style)
                .expect(400);

            expect(response.body).toEqual({
                success: false,
                message: 'Image file is required'
            });
        });

        it('should return 400 when prompt is missing', async () => {
            const response = await request(app)
                .post('/api/image/generate')
                .set('Authorization', 'Bearer mock-jwt-token')
                .field('style', validGenerationData.style)
                .attach('image', Buffer.from('fake-image-data'), 'test.jpg')
                .expect(400);

            expect(response.body).toEqual({
                success: false,
                message: 'Validation error',
                errors: [
                    {
                        field: 'prompt',
                        message: 'Prompt is required'
                    }
                ]
            });
        });

        it('should return 400 when style is missing', async () => {
            const response = await request(app)
                .post('/api/image/generate')
                .set('Authorization', 'Bearer mock-jwt-token')
                .field('prompt', validGenerationData.prompt)
                .attach('image', Buffer.from('fake-image-data'), 'test.jpg')
                .expect(400);

            expect(response.body).toEqual({
                success: false,
                message: 'Validation error',
                errors: [
                    {
                        field: 'style',
                        message: 'Style is required'
                    }
                ]
            });
        });

        it('should return 401 when not authenticated', async () => {
            const response = await request(app)
                .post('/api/image/generate')
                .field('prompt', validGenerationData.prompt)
                .field('style', validGenerationData.style)
                .attach('image', Buffer.from('fake-image-data'), 'test.jpg')
                .expect(401);

            expect(response.body.success).toBe(false);
            expect(response.body.message).toBe('Unauthorized access');
        });

        it('should return 503 for model overload error', async () => {
            (imageGenerationService.generateImage as jest.Mock).mockRejectedValue(new Error('Model overloaded'));

            const response = await request(app)
                .post('/api/image/generate')
                .set('Authorization', 'Bearer mock-jwt-token')
                .field('prompt', validGenerationData.prompt)
                .field('style', validGenerationData.style)
                .attach('image', Buffer.from('fake-image-data'), 'test.jpg')
                .expect(503);

            expect(response.body).toEqual({
                success: false,
                message: 'Model overloaded'
            });
        });

        it('should return 500 for general server error', async () => {
            (imageGenerationService.generateImage as jest.Mock).mockRejectedValue(new Error('Unexpected error'));

            const response = await request(app)
                .post('/api/image/generate')
                .set('Authorization', 'Bearer mock-jwt-token')
                .field('prompt', validGenerationData.prompt)
                .field('style', validGenerationData.style)
                .attach('image', Buffer.from('fake-image-data'), 'test.jpg')
                .expect(500);

            expect(response.body).toEqual({
                success: false,
                message: 'Failed to generate image'
            });
        });
    });

    describe('GET /api/image/generations', () => {
        const mockUser = {
            id: 'user-123',
            email: 'test@example.com',
            role: 'user'
        };

        it('should return user generations successfully', async () => {
            const mockGenerations = {
                generations: [
                    {
                        id: 'gen-1',
                        imageUrl: 'https://example.com/image1.jpg',
                        thumbnailUrl: 'https://example.com/thumb1.jpg',
                        prompt: 'Test prompt 1',
                        style: 'realistic',
                        createdAt: new Date().toISOString()
                    },
                    {
                        id: 'gen-2',
                        imageUrl: 'https://example.com/image2.jpg',
                        thumbnailUrl: 'https://example.com/thumb2.jpg',
                        prompt: 'Test prompt 2',
                        style: 'artistic',
                        createdAt: new Date().toISOString()
                    }
                ],
                pagination: {
                    total: 2,
                    limit: 10,
                    offset: 0,
                    hasNext: false,
                    hasPrevious: false
                }
            };

            (imageGenerationService.getUserGenerations as jest.Mock).mockResolvedValue(mockGenerations);

            const response = await request(app)
                .get('/api/image/generations')
                .set('Authorization', 'Bearer mock-jwt-token')
                .query({ limit: 10, offset: 0 })
                .expect(200);

            expect(response.body).toEqual({
                success: true,
                data: mockGenerations
            });

            expect(imageGenerationService.getUserGenerations).toHaveBeenCalledWith('mock-user-id', {
                limit: 10,
                offset: 0
            });
        });

        it('should return 401 when not authenticated', async () => {
            const response = await request(app)
                .get('/api/image/generations')
                .expect(401);

            expect(response.body.success).toBe(false);
            expect(response.body.message).toBe('Unauthorized access');
        });

        it('should return 500 for server error', async () => {
            (imageGenerationService.getUserGenerations as jest.Mock).mockRejectedValue(new Error('Database error'));

            const response = await request(app)
                .get('/api/image/generations')
                .set('Authorization', 'Bearer mock-jwt-token')
                .query({ limit: 10, offset: 0 })
                .expect(500);

            expect(response.body).toEqual({
                success: false,
                message: 'Failed to fetch generations'
            });
        });

        it('should handle pagination parameters correctly', async () => {
            const mockGenerations = {
                generations: [],
                pagination: {
                    total: 0,
                    limit: 5,
                    offset: 10,
                    hasNext: false,
                    hasPrevious: true
                }
            };

            (imageGenerationService.getUserGenerations as jest.Mock).mockResolvedValue(mockGenerations);

            const response = await request(app)
                .get('/api/image/generations')
                .set('Authorization', 'Bearer mock-jwt-token')
                .query({ limit: 5, offset: 10 })
                .expect(200);

            expect(imageGenerationService.getUserGenerations).toHaveBeenCalledWith('mock-user-id', {
                limit: 5,
                offset: 10
            });
        });
    });
});
