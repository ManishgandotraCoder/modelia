import { setupServer } from 'msw/node';
import { http, HttpResponse } from 'msw';

// Mock API responses
export const handlers = [
    // Auth endpoints
    http.post('/api/auth/register', () => {
        return HttpResponse.json({
            success: true,
            data: {
                user: {
                    id: 'user-123',
                    email: 'test@example.com',
                    name: 'Test User',
                    createdAt: '2023-01-01T00:00:00Z',
                    updatedAt: '2023-01-01T00:00:00Z'
                },
                token: 'mock-jwt-token',
                refreshToken: 'mock-refresh-token'
            }
        });
    }),

    http.post('/api/auth/login', () => {
        return HttpResponse.json({
            success: true,
            data: {
                user: {
                    id: 'user-123',
                    email: 'test@example.com',
                    name: 'Test User',
                    createdAt: '2023-01-01T00:00:00Z',
                    updatedAt: '2023-01-01T00:00:00Z'
                },
                token: 'mock-jwt-token',
                refreshToken: 'mock-refresh-token'
            }
        });
    }),

    http.get('/api/auth/profile', () => {
        return HttpResponse.json({
            success: true,
            data: {
                user: {
                    id: 'user-123',
                    email: 'test@example.com',
                    name: 'Test User',
                    createdAt: '2023-01-01T00:00:00Z',
                    updatedAt: '2023-01-01T00:00:00Z'
                }
            }
        });
    }),

    http.post('/api/auth/logout', () => {
        return HttpResponse.json({
            success: true,
            message: 'Logged out successfully'
        });
    }),

    // Image generation endpoints
    http.post('/api/image-generation/generate', () => {
        return HttpResponse.json({
            success: true,
            data: {
                id: 'gen-123',
                imageUrl: 'https://picsum.photos/512/512?random=1234567890',
                prompt: 'A beautiful sunset over mountains',
                style: 'realistic',
                createdAt: '2023-01-01T00:00:00Z',
                status: 'completed'
            }
        });
    }),

    http.get('/api/image-generation/history', () => {
        return HttpResponse.json({
            success: true,
            data: {
                generations: [
                    {
                        id: 'gen-1',
                        imageUrl: 'https://picsum.photos/512/512?random=1',
                        thumbnailUrl: 'https://picsum.photos/256/256?random=1',
                        prompt: 'Test prompt 1',
                        style: 'realistic',
                        createdAt: '2023-01-01T00:00:00Z'
                    },
                    {
                        id: 'gen-2',
                        imageUrl: 'https://picsum.photos/512/512?random=2',
                        thumbnailUrl: 'https://picsum.photos/256/256?random=2',
                        prompt: 'Test prompt 2',
                        style: 'artistic',
                        createdAt: '2023-01-02T00:00:00Z'
                    }
                ],
                pagination: {
                    total: 2,
                    limit: 10,
                    offset: 0,
                    hasNext: false,
                    hasPrevious: false
                }
            }
        });
    })
];

// Error handlers for testing error scenarios
export const errorHandlers = [
    http.post('/api/image-generation/generate', () => {
        return HttpResponse.json(
            { success: false, message: 'Model overloaded' },
            { status: 503 }
        );
    }),

    http.get('/api/auth/profile', () => {
        return HttpResponse.json(
            { success: false, message: 'Unauthorized' },
            { status: 401 }
        );
    })
];

export const server = setupServer(...handlers);
