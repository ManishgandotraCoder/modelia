import Joi from 'joi';

export const registerSchema = Joi.object({
	email: Joi.string().email().required().messages({
		'string.email': 'Please provide a valid email address',
		'any.required': 'Email is required'
	}),
	name: Joi.string().min(2).max(60).required().messages({
		'string.min': 'Name must be at least 2 characters long',
		'string.max': 'Name must not exceed 60 characters',
		'any.required': 'Name is required'
	}),
	password: Joi.string().min(6).max(100).required().messages({
		'string.min': 'Password must be at least 6 characters long',
		'string.max': 'Password must not exceed 100 characters',
		'any.required': 'Password is required'
	}),
});

export const loginSchema = Joi.object({
	email: Joi.string().email().required().messages({
		'string.email': 'Please provide a valid email address',
		'any.required': 'Email is required'
	}),
	password: Joi.string().min(6).max(100).required().messages({
		'string.min': 'Password must be at least 6 characters long',
		'string.max': 'Password must not exceed 100 characters',
		'any.required': 'Password is required'
	}),
});

// Add image generation schema
export const imageGenerationSchema = Joi.object({
	prompt: Joi.string().min(1).max(500).required().messages({
		'string.min': 'Prompt cannot be empty',
		'string.max': 'Prompt must not exceed 500 characters',
		'any.required': 'Prompt is required'
	}),
	style: Joi.string().min(1).max(50).required().messages({
		'string.min': 'Style cannot be empty',
		'string.max': 'Style must not exceed 50 characters',
		'any.required': 'Style is required'
	}),
});

// Add ID parameter validation schema
export const idParamSchema = Joi.object({
	id: Joi.string().required().messages({
		'any.required': 'ID parameter is required',
		'string.empty': 'ID parameter cannot be empty'
	}),
});

// Generation creation schema
export const generationSchema = Joi.object({
	prompt: Joi.string().min(1).max(500).required().messages({
		'string.min': 'Prompt cannot be empty',
		'string.max': 'Prompt must not exceed 500 characters',
		'any.required': 'Prompt is required'
	}),
	style: Joi.string().min(1).max(50).required().messages({
		'string.min': 'Style cannot be empty',
		'string.max': 'Style must not exceed 50 characters',
		'any.required': 'Style is required'
	}),
});

// Generation query schema
export const generationQuerySchema = Joi.object({
	limit: Joi.number().integer().min(1).max(50).optional().default(5).messages({
		'number.base': 'Limit must be a number',
		'number.integer': 'Limit must be an integer',
		'number.min': 'Limit must be at least 1',
		'number.max': 'Limit must not exceed 50'
	}),
	offset: Joi.number().integer().min(0).optional().default(0).messages({
		'number.base': 'Offset must be a number',
		'number.integer': 'Offset must be an integer',
		'number.min': 'Offset must be at least 0'
	}),
});

// Type definitions for TypeScript
export interface RegisterInput {
	email: string;
	name: string;
	password: string;
}

export interface LoginInput {
	email: string;
	password: string;
}

export interface ImageGenerationInput {
	prompt: string;
	style: string;
}
