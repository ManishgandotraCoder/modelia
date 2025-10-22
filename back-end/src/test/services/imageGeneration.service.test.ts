import { prisma } from '../../lib/prisma';

// Mock the prisma client
jest.mock('../../lib/prisma', () => ({
    prisma: {
        imageGeneration: {
            create: jest.fn(),
            findMany: jest.fn(),
            findFirst: jest.fn(),
            count: jest.fn(),
            deleteMany: jest.fn(),
        }
    }
}));

// Import the service after mocking
import { imageGenerationService } from '../../services/imageGeneration.service';

describe('Image Generation Service', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        // Reset Math.random to avoid flaky tests
        jest.spyOn(Math, 'random').mockReturnValue(0.1); // Less than 0.2 to avoid overload error
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    describe('generateImage', () => {
        const userId = 'user-123';
        const generationData = {
            prompt: 'A beautiful sunset over mountains',
            style: 'realistic'
        };

        it('should generate image successfully', async () => {
            const mockSavedGeneration = {
                id: 'gen-123',
                userId,
                prompt: generationData.prompt,
                style: generationData.style,
                imageUrl: 'https://picsum.photos/512/512?random=1234567890',
                thumbnailUrl: 'https://picsum.photos/512/512?random=1234567890',
                status: 'COMPLETED',
                createdAt: new Date('2023-01-01T00:00:00Z')
            };

            (prisma.imageGeneration.create as jest.Mock).mockResolvedValue(mockSavedGeneration);

            // Use a random value > 0.2 to avoid overload error
            const result = await imageGenerationService.generateImage(userId, generationData, 0.5);

            expect(result).toEqual({
                id: mockSavedGeneration.id,
                imageUrl: mockSavedGeneration.imageUrl,
                prompt: mockSavedGeneration.prompt,
                style: mockSavedGeneration.style,
                createdAt: mockSavedGeneration.createdAt.toISOString(),
                status: 'completed'
            });

            expect(prisma.imageGeneration.create).toHaveBeenCalledWith({
                data: {
                    userId,
                    prompt: generationData.prompt,
                    style: generationData.style,
                    imageUrl: expect.stringContaining('https://picsum.photos/512/512'),
                    thumbnailUrl: expect.stringContaining('https://picsum.photos/512/512'),
                    status: 'COMPLETED'
                }
            });
        });

        it('should throw model overloaded error', async () => {
            // Use a random value < 0.2 to trigger overload error
            await expect(imageGenerationService.generateImage(userId, generationData, 0.1))
                .rejects.toThrow('Model overloaded');

            expect(prisma.imageGeneration.create).not.toHaveBeenCalled();
        });

        it('should propagate database errors', async () => {
            (prisma.imageGeneration.create as jest.Mock).mockRejectedValue(new Error('Database connection failed'));

            await expect(imageGenerationService.generateImage(userId, generationData, 0.5))
                .rejects.toThrow('Database connection failed');
        });
    });

    describe('getUserGenerations', () => {
        const userId = 'user-123';
        const query = { limit: 5, offset: 0 };

        it('should return user generations with pagination', async () => {
            const mockGenerations = [
                {
                    id: 'gen-1',
                    imageUrl: 'https://example.com/image1.jpg',
                    thumbnailUrl: 'https://example.com/thumb1.jpg',
                    prompt: 'Test prompt 1',
                    style: 'realistic',
                    createdAt: new Date('2023-01-01T00:00:00Z'),
                    status: 'COMPLETED'
                },
                {
                    id: 'gen-2',
                    imageUrl: 'https://example.com/image2.jpg',
                    thumbnailUrl: 'https://example.com/thumb2.jpg',
                    prompt: 'Test prompt 2',
                    style: 'artistic',
                    createdAt: new Date('2023-01-02T00:00:00Z'),
                    status: 'COMPLETED'
                }
            ];

            (prisma.imageGeneration.count as jest.Mock).mockResolvedValue(2);
            (prisma.imageGeneration.findMany as jest.Mock).mockResolvedValue(mockGenerations);

            const result = await imageGenerationService.getUserGenerations(userId, query);

            expect(result).toEqual({
                generations: [
                    {
                        id: 'gen-1',
                        imageUrl: 'https://example.com/image1.jpg',
                        prompt: 'Test prompt 1',
                        style: 'realistic',
                        createdAt: '2023-01-01T00:00:00.000Z',
                        status: 'completed'
                    },
                    {
                        id: 'gen-2',
                        imageUrl: 'https://example.com/image2.jpg',
                        prompt: 'Test prompt 2',
                        style: 'artistic',
                        createdAt: '2023-01-02T00:00:00.000Z',
                        status: 'completed'
                    }
                ],
                pagination: {
                    total: 2,
                    page: 1,
                    limit: 5,
                    totalPages: 1,
                    hasNext: false,
                    hasPrevious: false
                }
            });

            expect(prisma.imageGeneration.count).toHaveBeenCalledWith({
                where: { userId }
            });
            expect(prisma.imageGeneration.findMany).toHaveBeenCalledWith({
                where: { userId },
                orderBy: { createdAt: 'desc' },
                skip: 0,
                take: 5,
                select: {
                    id: true,
                    imageUrl: true,
                    thumbnailUrl: true,
                    prompt: true,
                    style: true,
                    createdAt: true,
                    status: true
                }
            });
        });

        it('should handle pagination correctly', async () => {
            (prisma.imageGeneration.count as jest.Mock).mockResolvedValue(15);
            (prisma.imageGeneration.findMany as jest.Mock).mockResolvedValue([]);

            const result = await imageGenerationService.getUserGenerations(userId, { limit: 5, offset: 10 });

            expect(result.pagination).toEqual({
                total: 15,
                page: 3,
                limit: 5,
                totalPages: 3,
                hasNext: false,
                hasPrevious: true
            });
        });

        it('should use default pagination values', async () => {
            (prisma.imageGeneration.count as jest.Mock).mockResolvedValue(0);
            (prisma.imageGeneration.findMany as jest.Mock).mockResolvedValue([]);

            await imageGenerationService.getUserGenerations(userId, {});

            expect(prisma.imageGeneration.findMany).toHaveBeenCalledWith({
                where: { userId },
                orderBy: { createdAt: 'desc' },
                skip: 0,
                take: 5,
                select: expect.any(Object)
            });
        });

        it('should propagate database errors', async () => {
            (prisma.imageGeneration.count as jest.Mock).mockRejectedValue(new Error('Database connection failed'));

            await expect(imageGenerationService.getUserGenerations(userId, query))
                .rejects.toThrow('Database connection failed');
        });
    });

    describe('getGenerationById', () => {
        const userId = 'user-123';
        const generationId = 'gen-123';

        it('should return generation when found', async () => {
            const mockGeneration = {
                id: generationId,
                imageUrl: 'https://example.com/image.jpg',
                thumbnailUrl: 'https://example.com/thumb.jpg',
                prompt: 'Test prompt',
                style: 'realistic',
                createdAt: new Date('2023-01-01T00:00:00Z'),
                status: 'COMPLETED'
            };

            (prisma.imageGeneration.findFirst as jest.Mock).mockResolvedValue(mockGeneration);

            const result = await imageGenerationService.getGenerationById(userId, generationId);

            expect(result).toEqual({
                id: generationId,
                imageUrl: 'https://example.com/image.jpg',
                prompt: 'Test prompt',
                style: 'realistic',
                createdAt: '2023-01-01T00:00:00.000Z',
                status: 'completed'
            });

            expect(prisma.imageGeneration.findFirst).toHaveBeenCalledWith({
                where: {
                    id: generationId,
                    userId
                },
                select: {
                    id: true,
                    imageUrl: true,
                    thumbnailUrl: true,
                    prompt: true,
                    style: true,
                    createdAt: true,
                    status: true
                }
            });
        });

        it('should return null when generation not found', async () => {
            (prisma.imageGeneration.findFirst as jest.Mock).mockResolvedValue(null);

            const result = await imageGenerationService.getGenerationById(userId, generationId);

            expect(result).toBeNull();
        });

        it('should propagate database errors', async () => {
            (prisma.imageGeneration.findFirst as jest.Mock).mockRejectedValue(new Error('Database connection failed'));

            await expect(imageGenerationService.getGenerationById(userId, generationId))
                .rejects.toThrow('Database connection failed');
        });
    });

    describe('deleteGeneration', () => {
        const userId = 'user-123';
        const generationId = 'gen-123';

        it('should delete generation successfully', async () => {
            (prisma.imageGeneration.deleteMany as jest.Mock).mockResolvedValue({ count: 1 });

            const result = await imageGenerationService.deleteGeneration(userId, generationId);

            expect(result).toBe(true);
            expect(prisma.imageGeneration.deleteMany).toHaveBeenCalledWith({
                where: {
                    id: generationId,
                    userId
                }
            });
        });

        it('should return false when generation not found', async () => {
            (prisma.imageGeneration.deleteMany as jest.Mock).mockResolvedValue({ count: 0 });

            const result = await imageGenerationService.deleteGeneration(userId, generationId);

            expect(result).toBe(false);
        });

        it('should propagate database errors', async () => {
            (prisma.imageGeneration.deleteMany as jest.Mock).mockRejectedValue(new Error('Database connection failed'));

            await expect(imageGenerationService.deleteGeneration(userId, generationId))
                .rejects.toThrow('Database connection failed');
        });
    });
});