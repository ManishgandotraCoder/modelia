import request from 'supertest';
import { app } from '../../app';
import { prisma } from '../../lib/prisma';
import { registerUser, authenticateUser } from '../../services/auth.service';

// Mock the auth service
jest.mock('../../services/auth.service');

describe('Auth Controller', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('POST /api/auth/register', () => {
        const validUserData = {
            email: 'test@example.com',
            password: 'password123',
            name: 'Test User'
        };

        it('should register a new user successfully', async () => {
            const mockUser = {
                id: 'user-123',
                email: 'test@example.com',
                name: 'Test User',
                role: 'user',
                createdAt: new Date(),
                updatedAt: new Date()
            };

            (registerUser as jest.Mock).mockResolvedValue(mockUser);

            const response = await request(app)
                .post('/api/auth/register')
                .send(validUserData)
                .expect(201);

            expect(response.body).toEqual({
                success: true,
                data: {
                    user: {
                        id: mockUser.id,
                        email: mockUser.email,
                        name: mockUser.name,
                        createdAt: mockUser.createdAt.toISOString(),
                        updatedAt: mockUser.updatedAt.toISOString()
                    },
                    token: 'mock-jwt-token',
                    refreshToken: 'mock-jwt-token'
                }
            });

            expect(registerUser).toHaveBeenCalledWith(validUserData);
        });

        it('should return 400 for invalid email', async () => {
            const invalidData = {
                ...validUserData,
                email: 'invalid-email'
            };

            const response = await request(app)
                .post('/api/auth/register')
                .send(invalidData)
                .expect(400);

            expect(response.body.success).toBe(false);
            expect(response.body.message).toBe('Validation error');
        });

        it('should return 400 for short password', async () => {
            const invalidData = {
                ...validUserData,
                password: '123'
            };

            const response = await request(app)
                .post('/api/auth/register')
                .send(invalidData)
                .expect(400);

            expect(response.body.success).toBe(false);
            expect(response.body.message).toBe('Validation error');
        });

        it('should return 400 for missing required fields', async () => {
            const response = await request(app)
                .post('/api/auth/register')
                .send({})
                .expect(400);

            expect(response.body.success).toBe(false);
        });

        it('should return 400 for duplicate email', async () => {
            (registerUser as jest.Mock).mockRejectedValue(new Error('Email already in use'));

            const response = await request(app)
                .post('/api/auth/register')
                .send(validUserData)
                .expect(400);

            expect(response.body.success).toBe(false);
            expect(response.body.message).toBe('Email already in use');
        });

        it('should return 500 for server error', async () => {
            (registerUser as jest.Mock).mockRejectedValue(new Error('Database connection failed'));

            const response = await request(app)
                .post('/api/auth/register')
                .send(validUserData)
                .expect(500);

            expect(response.body.success).toBe(false);
            expect(response.body.message).toBe('Database connection failed');
        });
    });

    describe('POST /api/auth/login', () => {
        const validLoginData = {
            email: 'test@example.com',
            password: 'password123'
        };

        it('should login user successfully', async () => {
            const mockUser = {
                id: 'user-123',
                email: 'test@example.com',
                name: 'Test User',
                role: 'user',
                createdAt: new Date(),
                updatedAt: new Date()
            };

            (authenticateUser as jest.Mock).mockResolvedValue(mockUser);

            const response = await request(app)
                .post('/api/auth/login')
                .send(validLoginData)
                .expect(200);

            expect(response.body).toEqual({
                success: true,
                data: {
                    user: {
                        id: mockUser.id,
                        email: mockUser.email,
                        name: mockUser.name,
                        createdAt: mockUser.createdAt.toISOString(),
                        updatedAt: mockUser.updatedAt.toISOString()
                    },
                    token: 'mock-jwt-token',
                    refreshToken: 'mock-jwt-token'
                }
            });

            expect(authenticateUser).toHaveBeenCalledWith(validLoginData);
        });

        it('should return 400 for invalid email format', async () => {
            const invalidData = {
                ...validLoginData,
                email: 'invalid-email'
            };

            const response = await request(app)
                .post('/api/auth/login')
                .send(invalidData)
                .expect(400);

            expect(response.body.success).toBe(false);
            expect(response.body.message).toBe('Validation error');
        });

        it('should return 400 for missing password', async () => {
            const invalidData = {
                email: 'test@example.com'
            };

            const response = await request(app)
                .post('/api/auth/login')
                .send(invalidData)
                .expect(400);

            expect(response.body.success).toBe(false);
            expect(response.body.message).toBe('Validation error');
        });

        it('should return 400 for invalid credentials', async () => {
            (authenticateUser as jest.Mock).mockRejectedValue(new Error('Invalid credentials'));

            const response = await request(app)
                .post('/api/auth/login')
                .send(validLoginData)
                .expect(400);

            expect(response.body.success).toBe(false);
            expect(response.body.message).toBe('Invalid credentials');
        });

        it('should return 500 for server error', async () => {
            (authenticateUser as jest.Mock).mockRejectedValue(new Error('Database connection failed'));

            const response = await request(app)
                .post('/api/auth/login')
                .send(validLoginData)
                .expect(500);

            expect(response.body.success).toBe(false);
            expect(response.body.message).toBe('Database connection failed');
        });
    });

    describe('GET /api/auth/profile', () => {
        it('should return user profile when authenticated', async () => {
            const mockUser = {
                id: 'user-123',
                email: 'test@example.com',
                name: 'Test User',
                role: 'user',
                createdAt: new Date(),
                updatedAt: new Date()
            };

            const response = await request(app)
                .get('/api/auth/profile')
                .set('Authorization', 'Bearer mock-jwt-token')
                .expect(200);

            expect(response.body).toEqual({
                success: true,
                data: {
                    user: {
                        id: 'mock-user-id',
                        email: 'test@example.com',
                        name: 'Test User',
                        createdAt: expect.any(String),
                        updatedAt: expect.any(String)
                    }
                }
            });
        });

        it('should return 401 when not authenticated', async () => {
            const response = await request(app)
                .get('/api/auth/profile')
                .expect(401);

            expect(response.body.success).toBe(false);
            expect(response.body.message).toBe('Unauthorized access');
        });

        it('should return 401 for invalid token', async () => {
            const response = await request(app)
                .get('/api/auth/profile')
                .set('Authorization', 'Bearer invalid-token')
                .expect(401);

            expect(response.body.success).toBe(false);
            expect(response.body.message).toBe('Unauthorized access');
        });
    });

    describe('POST /api/auth/logout', () => {
        it('should logout successfully', async () => {
            const response = await request(app)
                .post('/api/auth/logout')
                .set('Authorization', 'Bearer mock-jwt-token')
                .expect(200);

            expect(response.body).toEqual({
                success: true,
                message: 'Logged out successfully. All tokens have been invalidated.'
            });
        });

        it('should logout successfully without token', async () => {
            const response = await request(app)
                .post('/api/auth/logout')
                .expect(401);

            expect(response.body).toEqual({
                success: false,
                message: 'Unauthorized access'
            });
        });
    });
});
