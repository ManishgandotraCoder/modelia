import { prisma } from '../lib/prisma';
import { logger } from '../utils/logger';

export interface ImageGenerationData {
    prompt: string;
    style: string;
    imageUrl: string;
    thumbnailUrl: string;
    status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
}

export interface GenerationQuery {
    limit?: number;
    offset?: number;
}

export interface PaginationInfo {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNext: boolean;
    hasPrevious: boolean;
}

export interface GenerationResponse {
    id: string;
    imageUrl: string;
    prompt: string;
    style: string;
    createdAt: string;
    status: string;
}

export interface GenerationsListResponse {
    generations: GenerationResponse[];
    pagination: PaginationInfo;
}

class ImageGenerationService {
    /**
     * Generate a new image
     */
    async generateImage(userId: string, data: Omit<ImageGenerationData, 'imageUrl' | 'thumbnailUrl' | 'status'>, randomValue?: number): Promise<GenerationResponse> {
        try {
            // Simulate processing time (1-3 seconds)
            const delay = 1000 + Math.random() * 2000;
            await new Promise(resolve => setTimeout(resolve, delay));

            // Use provided random value for testing, or generate one
            const random = randomValue !== undefined ? randomValue : Math.random();

            // 20% chance of model overloaded error
            if (random < 0.2) {
                throw new Error('Model overloaded');
            }

            // Generate mock image URL
            const mockImageUrl = `https://picsum.photos/512/512?random=${Date.now()}`;

            // Save to database
            const savedGeneration = await prisma.imageGeneration.create({
                data: {
                    userId,
                    prompt: data.prompt,
                    style: data.style,
                    imageUrl: mockImageUrl,
                    thumbnailUrl: mockImageUrl,
                    status: 'COMPLETED'
                }
            });

            logger.info(`Image generated for user ${userId}: ${savedGeneration.id}`);

            return {
                id: savedGeneration.id,
                imageUrl: savedGeneration.imageUrl,
                prompt: savedGeneration.prompt,
                style: savedGeneration.style,
                createdAt: savedGeneration.createdAt.toISOString(),
                status: savedGeneration.status.toLowerCase()
            };
        } catch (error) {
            logger.error('Image generation error:', error);
            throw error;
        }
    }

    /**
     * Get user's generations with pagination
     */
    async getUserGenerations(userId: string, query: GenerationQuery): Promise<GenerationsListResponse> {
        try {
            const { limit = 5, offset = 0 } = query;
            const limitNum = Number(limit);
            const offsetNum = Number(offset);

            // Get total count for pagination info
            const totalCount = await prisma.imageGeneration.count({
                where: { userId }
            });

            const generations = await prisma.imageGeneration.findMany({
                where: { userId },
                orderBy: { createdAt: 'desc' },
                skip: offsetNum,
                take: limitNum,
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

            const totalPages = Math.ceil(totalCount / limitNum);
            const currentPage = Math.floor(offsetNum / limitNum) + 1;

            return {
                generations: generations.map(gen => ({
                    id: gen.id,
                    imageUrl: gen.imageUrl,
                    prompt: gen.prompt,
                    style: gen.style,
                    createdAt: gen.createdAt.toISOString(),
                    status: gen.status.toLowerCase()
                })),
                pagination: {
                    total: totalCount,
                    page: currentPage,
                    limit: limitNum,
                    totalPages,
                    hasNext: currentPage < totalPages,
                    hasPrevious: currentPage > 1
                }
            };
        } catch (error) {
            logger.error('Failed to fetch generations:', error);
            throw error;
        }
    }

    /**
     * Get a specific generation by ID
     */
    async getGenerationById(userId: string, generationId: string): Promise<GenerationResponse | null> {
        try {
            const generation = await prisma.imageGeneration.findFirst({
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

            if (!generation) {
                return null;
            }

            return {
                id: generation.id,
                imageUrl: generation.imageUrl,
                prompt: generation.prompt,
                style: generation.style,
                createdAt: generation.createdAt.toISOString(),
                status: generation.status.toLowerCase()
            };
        } catch (error) {
            logger.error('Failed to fetch generation:', error);
            throw error;
        }
    }

    /**
     * Delete a generation
     */
    async deleteGeneration(userId: string, generationId: string): Promise<boolean> {
        try {
            const deleted = await prisma.imageGeneration.deleteMany({
                where: {
                    id: generationId,
                    userId
                }
            });

            return deleted.count > 0;
        } catch (error) {
            logger.error('Failed to delete generation:', error);
            throw error;
        }
    }
}

export const imageGenerationService = new ImageGenerationService();
