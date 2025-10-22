import { registerSchema, loginSchema, refreshTokenSchema } from '../../validation/auth.validation';

describe('Auth Validation', () => {
    describe('registerSchema', () => {
        it('should validate correct registration data', () => {
            const validData = {
                email: 'test@example.com',
                password: 'password123',
                username: 'testuser123'
            };

            const { error } = registerSchema.validate(validData);
            expect(error).toBeUndefined();
        });

        it('should reject invalid email format', () => {
            const invalidData = {
                email: 'invalid-email',
                password: 'password123',
                username: 'testuser123'
            };

            const { error } = registerSchema.validate(invalidData);
            expect(error).toBeDefined();
            expect(error?.details[0].message).toContain('valid email address');
        });

        it('should reject short password', () => {
            const invalidData = {
                email: 'test@example.com',
                password: '123',
                username: 'testuser123'
            };

            const { error } = registerSchema.validate(invalidData);
            expect(error).toBeDefined();
            expect(error?.details[0].message).toContain('at least 8 characters');
        });

        it('should reject short username', () => {
            const invalidData = {
                email: 'test@example.com',
                password: 'password123',
                username: 'ab'
            };

            const { error } = registerSchema.validate(invalidData);
            expect(error).toBeDefined();
            expect(error?.details[0].message).toContain('at least 3 characters');
        });

        it('should reject long username', () => {
            const invalidData = {
                email: 'test@example.com',
                password: 'password123',
                username: 'a'.repeat(31)
            };

            const { error } = registerSchema.validate(invalidData);
            expect(error).toBeDefined();
            expect(error?.details[0].message).toContain('not exceed 30 characters');
        });

        it('should reject username with special characters', () => {
            const invalidData = {
                email: 'test@example.com',
                password: 'password123',
                username: 'test-user!'
            };

            const { error } = registerSchema.validate(invalidData);
            expect(error).toBeDefined();
            expect(error?.details[0].message).toContain('alphanumeric characters');
        });

        it('should reject missing email', () => {
            const invalidData = {
                password: 'password123',
                username: 'testuser123'
            };

            const { error } = registerSchema.validate(invalidData);
            expect(error).toBeDefined();
            expect(error?.details[0].message).toContain('Email is required');
        });

        it('should reject missing password', () => {
            const invalidData = {
                email: 'test@example.com',
                username: 'testuser123'
            };

            const { error } = registerSchema.validate(invalidData);
            expect(error).toBeDefined();
            expect(error?.details[0].message).toContain('Password is required');
        });

        it('should reject missing username', () => {
            const invalidData = {
                email: 'test@example.com',
                password: 'password123'
            };

            const { error } = registerSchema.validate(invalidData);
            expect(error).toBeDefined();
            expect(error?.details[0].message).toContain('Username is required');
        });
    });

    describe('loginSchema', () => {
        it('should validate correct login data', () => {
            const validData = {
                email: 'test@example.com',
                password: 'password123'
            };

            const { error } = loginSchema.validate(validData);
            expect(error).toBeUndefined();
        });

        it('should reject invalid email format', () => {
            const invalidData = {
                email: 'invalid-email',
                password: 'password123'
            };

            const { error } = loginSchema.validate(invalidData);
            expect(error).toBeDefined();
            expect(error?.details[0].message).toContain('valid email address');
        });

        it('should reject missing email', () => {
            const invalidData = {
                password: 'password123'
            };

            const { error } = loginSchema.validate(invalidData);
            expect(error).toBeDefined();
            expect(error?.details[0].message).toContain('Email is required');
        });

        it('should reject missing password', () => {
            const invalidData = {
                email: 'test@example.com'
            };

            const { error } = loginSchema.validate(invalidData);
            expect(error).toBeDefined();
            expect(error?.details[0].message).toContain('Password is required');
        });

        it('should reject empty password string', () => {
            const validData = {
                email: 'test@example.com',
                password: ''
            };

            const { error } = loginSchema.validate(validData);
            expect(error).toBeDefined();
            expect(error?.details[0].message).toContain('not allowed to be empty');
        });
    });

    describe('refreshTokenSchema', () => {
        it('should validate correct refresh token data', () => {
            const validData = {
                refreshToken: 'valid-refresh-token'
            };

            const { error } = refreshTokenSchema.validate(validData);
            expect(error).toBeUndefined();
        });

        it('should reject missing refresh token', () => {
            const invalidData = {};

            const { error } = refreshTokenSchema.validate(invalidData);
            expect(error).toBeDefined();
            expect(error?.details[0].message).toContain('Refresh token is required');
        });

        it('should reject empty refresh token', () => {
            const invalidData = {
                refreshToken: ''
            };

            const { error } = refreshTokenSchema.validate(invalidData);
            expect(error).toBeDefined();
            expect(error?.details[0].message).toContain('not allowed to be empty');
        });
    });
});
