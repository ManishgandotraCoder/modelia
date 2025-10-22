import { Request, Response } from 'express';
import { imageGenerationService } from '../services/imageGeneration.service';
import { logger } from '../utils/logger';

export const generateImageController = async (req: Request, res: Response): Promise<void> => {
    try {
        const { prompt, style } = req.body;
        const imageFile = req.file;
        const userId = (req.user as any).id;

        if (!imageFile) {
            res.status(400).json({
                success: false,
                message: 'Image file is required'
            });
            return;
        }

        if (!prompt || !style) {
            res.status(400).json({
                success: false,
                message: 'Prompt and style are required'
            });
            return;
        }

        const result = await imageGenerationService.generateImage(userId, {
            prompt,
            style
        });

        res.json({
            success: true,
            data: result
        });
    } catch (error) {
        logger.error('Image generation controller error:', error);

        if (error instanceof Error && error.message === 'Model overloaded') {
            res.status(503).json({
                success: false,
                message: 'Model overloaded'
            });
            return;
        }

        res.status(500).json({
            success: false,
            message: 'Failed to generate image'
        });
    }
};

export const getUserGenerationsController = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = (req.user as any).id;
        const { limit, offset } = (req as any).validatedQuery;

        const result = await imageGenerationService.getUserGenerations(userId, {
            limit: Number(limit),
            offset: Number(offset)
        });

        res.json({
            success: true,
            data: result
        });
    } catch (error) {
        logger.error('Get generations controller error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch generations'
        });
    }
};

