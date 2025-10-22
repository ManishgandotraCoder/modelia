import { Router } from 'express';
import multer from 'multer';
import { authenticateToken } from '../middleware/passport';
import { validateBody, validateQuery } from '../middleware/validate';
import { generationSchema, generationQuerySchema } from '../services/schemas';
import {
    generateImageController,
    getUserGenerationsController,
} from '../controllers/generations.controller';

export const imageGenerationRouter = Router();

// Configure multer for file uploads
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 10 * 1024 * 1024, // 10MB limit
    },
    fileFilter: (_req, file, cb) => {
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('Only image files are allowed'));
        }
    },
});

/**
 * @swagger
 * /api/image-generation:
 *   post:
 *     summary: Generate a new image
 *     tags: [Image Generation]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - prompt
 *               - style
 *               - image
 *             properties:
 *               prompt:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 500
 *                 description: Text prompt describing the desired image
 *                 example: "A beautiful sunset over mountains with a lake reflection"
 *               style:
 *                 type: string
 *                 enum: [realistic, cartoon, anime, oil_painting, watercolor]
 *                 description: Art style for the generated image
 *                 example: "realistic"
 *               image:
 *                 type: string
 *                 format: binary
 *                 description: Reference image file (JPEG, PNG, WebP)
 *     responses:
 *       200:
 *         description: Image generated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ImageGenerationResponse'
 *       400:
 *         description: Bad request - missing required fields or invalid image
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: Unauthorized - invalid token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       503:
 *         description: Service unavailable - model overloaded
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
imageGenerationRouter.post('/generate', authenticateToken, upload.single('image'), validateBody(generationSchema), generateImageController);

/**
 * @swagger
 * /api/image-generation:
 *   get:
 *     summary: Get user's image generations with pagination
 *     tags: [Image Generation]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 50
 *           default: 5
 *         description: Number of generations to return
 *         example: 10
 *       - in: query
 *         name: offset
 *         schema:
 *           type: integer
 *           minimum: 0
 *           default: 0
 *         description: Number of generations to skip
 *         example: 0
 *     responses:
 *       200:
 *         description: Generations retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/GenerationsResponse'
 *       401:
 *         description: Unauthorized - invalid token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
imageGenerationRouter.get('/generations', authenticateToken, validateQuery(generationQuerySchema), getUserGenerationsController);
