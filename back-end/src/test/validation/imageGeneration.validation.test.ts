import { imageGenerationSchema, imageUploadSchema } from '../../validation/imageGeneration.validation';

describe('Image Generation Validation', () => {
    describe('imageGenerationSchema', () => {
        it('should validate correct generation data', () => {
            const validData = {
                prompt: 'A beautiful sunset over mountains',
                style: 'realistic',
                size: '512x512',
                quality: 'standard'
            };

            const { error } = imageGenerationSchema.validate(validData);
            expect(error).toBeUndefined();
        });

        it('should validate with minimal required data', () => {
            const validData = {
                prompt: 'A beautiful sunset over mountains'
            };

            const { error } = imageGenerationSchema.validate(validData);
            expect(error).toBeUndefined();
        });

        it('should reject empty prompt', () => {
            const invalidData = {
                prompt: '',
                style: 'realistic'
            };

            const { error } = imageGenerationSchema.validate(invalidData);
            expect(error).toBeDefined();
            expect(error?.details[0].message).toContain('not allowed to be empty');
        });

        it('should reject missing prompt', () => {
            const invalidData = {
                style: 'realistic'
            };

            const { error } = imageGenerationSchema.validate(invalidData);
            expect(error).toBeDefined();
            expect(error?.details[0].message).toContain('Prompt is required');
        });

        it('should reject prompt that is too long', () => {
            const invalidData = {
                prompt: 'a'.repeat(1001),
                style: 'realistic'
            };

            const { error } = imageGenerationSchema.validate(invalidData);
            expect(error).toBeDefined();
            expect(error?.details[0].message).toContain('not exceed 1000 characters');
        });

        it('should reject invalid style', () => {
            const invalidData = {
                prompt: 'A beautiful sunset over mountains',
                style: 'invalid-style'
            };

            const { error } = imageGenerationSchema.validate(invalidData);
            expect(error).toBeDefined();
            expect(error?.details[0].message).toContain('Style must be one of: realistic, artistic, cartoon, abstract');
        });

        it('should accept all valid styles', () => {
            const validStyles = ['realistic', 'artistic', 'cartoon', 'abstract'];

            validStyles.forEach(style => {
                const validData = {
                    prompt: 'A beautiful sunset over mountains',
                    style
                };

                const { error } = imageGenerationSchema.validate(validData);
                expect(error).toBeUndefined();
            });
        });

        it('should reject invalid size', () => {
            const invalidData = {
                prompt: 'A beautiful sunset over mountains',
                size: '999x999'
            };

            const { error } = imageGenerationSchema.validate(invalidData);
            expect(error).toBeDefined();
            expect(error?.details[0].message).toContain('Size must be one of: 256x256, 512x512, 1024x1024');
        });

        it('should accept all valid sizes', () => {
            const validSizes = ['256x256', '512x512', '1024x1024'];

            validSizes.forEach(size => {
                const validData = {
                    prompt: 'A beautiful sunset over mountains',
                    size
                };

                const { error } = imageGenerationSchema.validate(validData);
                expect(error).toBeUndefined();
            });
        });

        it('should reject invalid quality', () => {
            const invalidData = {
                prompt: 'A beautiful sunset over mountains',
                quality: 'ultra-hd'
            };

            const { error } = imageGenerationSchema.validate(invalidData);
            expect(error).toBeDefined();
            expect(error?.details[0].message).toContain('Quality must be either standard or hd');
        });

        it('should accept all valid qualities', () => {
            const validQualities = ['standard', 'hd'];

            validQualities.forEach(quality => {
                const validData = {
                    prompt: 'A beautiful sunset over mountains',
                    quality
                };

                const { error } = imageGenerationSchema.validate(validData);
                expect(error).toBeUndefined();
            });
        });
    });

    describe('imageUploadSchema', () => {
        it('should validate correct file data', () => {
            const validData = {
                file: {
                    fieldname: 'image',
                    originalname: 'test.jpg',
                    encoding: '7bit',
                    mimetype: 'image/jpeg',
                    size: 1024 * 1024 // 1MB
                }
            };

            const { error } = imageUploadSchema.validate(validData);
            expect(error).toBeUndefined();
        });

        it('should reject missing file', () => {
            const invalidData = {};

            const { error } = imageUploadSchema.validate(invalidData);
            expect(error).toBeDefined();
            expect(error?.details[0].message).toContain('Image file is required');
        });

        it('should reject invalid mimetype', () => {
            const invalidData = {
                file: {
                    fieldname: 'image',
                    originalname: 'test.txt',
                    encoding: '7bit',
                    mimetype: 'text/plain',
                    size: 1024
                }
            };

            const { error } = imageUploadSchema.validate(invalidData);
            expect(error).toBeDefined();
            expect(error?.details[0].message).toContain('must be one of [image/jpeg, image/png, image/gif, image/webp]');
        });

        it('should accept all valid mimetypes', () => {
            const validMimetypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

            validMimetypes.forEach(mimetype => {
                const validData = {
                    file: {
                        fieldname: 'image',
                        originalname: 'test.jpg',
                        encoding: '7bit',
                        mimetype,
                        size: 1024 * 1024
                    }
                };

                const { error } = imageUploadSchema.validate(validData);
                expect(error).toBeUndefined();
            });
        });

        it('should reject file that is too large', () => {
            const invalidData = {
                file: {
                    fieldname: 'image',
                    originalname: 'test.jpg',
                    encoding: '7bit',
                    mimetype: 'image/jpeg',
                    size: 6 * 1024 * 1024 // 6MB (exceeds 5MB limit)
                }
            };

            const { error } = imageUploadSchema.validate(invalidData);
            expect(error).toBeDefined();
            expect(error?.details[0].message).toContain('must be less than or equal to');
        });

        it('should accept file at size limit', () => {
            const validData = {
                file: {
                    fieldname: 'image',
                    originalname: 'test.jpg',
                    encoding: '7bit',
                    mimetype: 'image/jpeg',
                    size: 5 * 1024 * 1024 // Exactly 5MB
                }
            };

            const { error } = imageUploadSchema.validate(validData);
            expect(error).toBeUndefined();
        });

        it('should reject missing required file fields', () => {
            const invalidData = {
                file: {
                    fieldname: 'image',
                    // missing other required fields
                }
            };

            const { error } = imageUploadSchema.validate(invalidData);
            expect(error).toBeDefined();
        });
    });
});
