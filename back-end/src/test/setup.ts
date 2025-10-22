import { prisma } from '../lib/prisma';

// Mock Prisma client for testing
jest.mock('../lib/prisma', () => ({
    prisma: {
        user: {
            create: jest.fn(),
            findUnique: jest.fn(),
            findFirst: jest.fn(),
            findMany: jest.fn(),
            update: jest.fn(),
            delete: jest.fn(),
        },
        imageGeneration: {
            create: jest.fn(),
            findMany: jest.fn(),
            findFirst: jest.fn(),
            update: jest.fn(),
            delete: jest.fn(),
        },
        tokenBlacklist: {
            create: jest.fn(),
            findFirst: jest.fn(),
            findMany: jest.fn(),
        },
        $connect: jest.fn(),
        $disconnect: jest.fn(),
    }
}));

// Mock logger to avoid console output during tests
jest.mock('../utils/logger', () => ({
    logger: {
        info: jest.fn(),
        error: jest.fn(),
        warn: jest.fn(),
        debug: jest.fn(),
    }
}));

// Mock JWT utilities
jest.mock('../utils/jwt', () => ({
    signAccessToken: jest.fn(() => 'mock-jwt-token'),
    jwtExtractBearer: jest.fn((authHeader) => {
        if (authHeader && authHeader.startsWith('Bearer ')) {
            return authHeader.substring(7);
        }
        return null;
    }),
    verifyAccessToken: jest.fn(() => ({
        userId: 'test-user-id',
        email: 'test@example.com',
        role: 'user'
    }))
}));

// Mock token service
jest.mock('../services/token.service', () => ({
    blacklistToken: jest.fn(),
    blacklistAllUserTokens: jest.fn(),
    isTokenBlacklisted: jest.fn(() => false),
}));

// Mock passport authentication
jest.mock('../middleware/passport', () => ({
    __esModule: true,
    default: {
        initialize: jest.fn(() => (req: any, res: any, next: any) => next()),
        authenticate: jest.fn((strategy: string, options: any) => {
            return (req: any, res: any, next: any) => {
                // Check if Authorization header is present
                const authHeader = req.headers.authorization;
                if (!authHeader || !authHeader.startsWith('Bearer ')) {
                    return res.status(401).json({
                        success: false,
                        message: 'Unauthorized access'
                    });
                }

                // Check if token is invalid
                const token = authHeader.substring(7);
                if (token === 'invalid-token') {
                    return res.status(401).json({
                        success: false,
                        message: 'Unauthorized access'
                    });
                }

                // Mock successful authentication
                req.user = {
                    id: 'mock-user-id',
                    email: 'test@example.com',
                    name: 'Test User'
                };
                next();
            };
        })
    },
    authenticateToken: jest.fn((req: any, res: any, next: any) => {
        // Check if Authorization header is present
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                success: false,
                message: 'Unauthorized access'
            });
        }

        // Mock successful authentication
        req.user = {
            id: 'mock-user-id',
            email: 'test@example.com',
            name: 'Test User'
        };
        next();
    })
}));

// Mock User model
jest.mock('../models/User', () => ({
    User: {
        findById: jest.fn().mockResolvedValue({
            id: 'mock-user-id',
            email: 'test@example.com',
            name: 'Test User'
        }),
        findByEmail: jest.fn().mockResolvedValue({
            id: 'mock-user-id',
            email: 'test@example.com',
            name: 'Test User',
            password: 'hashed-password'
        }),
        create: jest.fn().mockResolvedValue({
            id: 'mock-user-id',
            email: 'test@example.com',
            name: 'Test User'
        })
    }
}));

// Mock TokenBlacklist model
jest.mock('../models/TokenBlacklist', () => ({
    TokenBlacklist: {
        findOne: jest.fn().mockResolvedValue(null),
        create: jest.fn().mockResolvedValue({})
    }
}));

// Global test setup
beforeAll(async () => {
    // Setup any global test configuration
});

afterAll(async () => {
    // Cleanup after all tests
    jest.clearAllMocks();
});

beforeEach(() => {
    // Reset mocks before each test
    jest.clearAllMocks();
});

afterEach(() => {
    // Cleanup after each test
});
