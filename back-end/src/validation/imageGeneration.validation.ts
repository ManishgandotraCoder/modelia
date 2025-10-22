import Joi from 'joi';

export const imageGenerationSchema = Joi.object({
    prompt: Joi.string().min(1).max(1000).required().messages({
        'string.min': 'Prompt cannot be empty',
        'string.max': 'Prompt must not exceed 1000 characters',
        'any.required': 'Prompt is required',
    }),
    style: Joi.string().valid('realistic', 'artistic', 'cartoon', 'abstract').optional().messages({
        'any.only': 'Style must be one of: realistic, artistic, cartoon, abstract',
    }),
    size: Joi.string().valid('256x256', '512x512', '1024x1024').optional().messages({
        'any.only': 'Size must be one of: 256x256, 512x512, 1024x1024',
    }),
    quality: Joi.string().valid('standard', 'hd').optional().messages({
        'any.only': 'Quality must be either standard or hd',
    }),
});

export const imageUploadSchema = Joi.object({
    file: Joi.object({
        fieldname: Joi.string().required(),
        originalname: Joi.string().required(),
        encoding: Joi.string().required(),
        mimetype: Joi.string().valid('image/jpeg', 'image/png', 'image/gif', 'image/webp').required(),
        size: Joi.number().max(5 * 1024 * 1024).required(), // 5MB max
    }).required().messages({
        'any.required': 'Image file is required',
    }),
});

