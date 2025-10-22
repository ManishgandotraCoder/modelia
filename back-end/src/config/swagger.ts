import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import { Express } from 'express';

const options: swaggerJsdoc.Options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Video Provider API',
            version: '1.0.0',
            description: 'API documentation for Video Provider application',
            contact: {
                name: 'API Support',
                email: 'support@videoprovider.com',
            },
        },
        servers: [
            {
                url: 'http://localhost:4000',
                description: 'Development server',
            },
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                },
            },
            schemas: {
                User: {
                    type: 'object',
                    properties: {
                        id: {
                            type: 'string',
                            format: 'uuid',
                            description: 'User unique identifier',
                        },
                        email: {
                            type: 'string',
                            format: 'email',
                            description: 'User email address',
                        },
                        username: {
                            type: 'string',
                            description: 'User username',
                        },
                        createdAt: {
                            type: 'string',
                            format: 'date-time',
                            description: 'User creation timestamp',
                        },
                        updatedAt: {
                            type: 'string',
                            format: 'date-time',
                            description: 'User last update timestamp',
                        },
                    },
                },
                LoginRequest: {
                    type: 'object',
                    required: ['email', 'password'],
                    properties: {
                        email: {
                            type: 'string',
                            format: 'email',
                            description: 'User email address',
                        },
                        password: {
                            type: 'string',
                            minLength: 6,
                            description: 'User password',
                        },
                    },
                },
                RegisterRequest: {
                    type: 'object',
                    required: ['email', 'password', 'username'],
                    properties: {
                        email: {
                            type: 'string',
                            format: 'email',
                            description: 'User email address',
                        },
                        password: {
                            type: 'string',
                            minLength: 6,
                            description: 'User password',
                        },
                        username: {
                            type: 'string',
                            minLength: 3,
                            description: 'User username',
                        },
                    },
                },
                AuthResponse: {
                    type: 'object',
                    properties: {
                        success: {
                            type: 'boolean',
                            description: 'Request success status',
                        },
                        data: {
                            type: 'object',
                            properties: {
                                user: {
                                    $ref: '#/components/schemas/User',
                                },
                                token: {
                                    type: 'string',
                                    description: 'JWT access token',
                                },
                                refreshToken: {
                                    type: 'string',
                                    description: 'JWT refresh token',
                                },
                            },
                        },
                    },
                },
                ImageGenerationRequest: {
                    type: 'object',
                    required: ['prompt', 'style'],
                    properties: {
                        prompt: {
                            type: 'string',
                            minLength: 1,
                            description: 'Text prompt for image generation',
                        },
                        style: {
                            type: 'string',
                            enum: ['realistic', 'cartoon', 'anime', 'oil_painting', 'watercolor'],
                            description: 'Art style for the generated image',
                        },
                    },
                },
                ImageGenerationResponse: {
                    type: 'object',
                    properties: {
                        success: {
                            type: 'boolean',
                            description: 'Request success status',
                        },
                        data: {
                            type: 'object',
                            properties: {
                                id: {
                                    type: 'string',
                                    description: 'Generation unique identifier',
                                },
                                imageUrl: {
                                    type: 'string',
                                    format: 'uri',
                                    description: 'URL of the generated image',
                                },
                                prompt: {
                                    type: 'string',
                                    description: 'Text prompt used for generation',
                                },
                                style: {
                                    type: 'string',
                                    description: 'Art style used for generation',
                                },
                                createdAt: {
                                    type: 'string',
                                    format: 'date-time',
                                    description: 'Generation creation timestamp',
                                },
                                status: {
                                    type: 'string',
                                    enum: ['pending', 'processing', 'completed', 'failed'],
                                    description: 'Generation status',
                                },
                            },
                        },
                    },
                },
                GenerationsQuery: {
                    type: 'object',
                    properties: {
                        limit: {
                            type: 'integer',
                            minimum: 1,
                            maximum: 50,
                            default: 5,
                            description: 'Number of generations to return',
                        },
                        offset: {
                            type: 'integer',
                            minimum: 0,
                            default: 0,
                            description: 'Number of generations to skip',
                        },
                    },
                },
                GenerationsResponse: {
                    type: 'object',
                    properties: {
                        success: {
                            type: 'boolean',
                            description: 'Request success status',
                        },
                        data: {
                            type: 'object',
                            properties: {
                                generations: {
                                    type: 'array',
                                    items: {
                                        type: 'object',
                                        properties: {
                                            id: {
                                                type: 'string',
                                                description: 'Generation unique identifier',
                                            },
                                            imageUrl: {
                                                type: 'string',
                                                format: 'uri',
                                                description: 'URL of the generated image',
                                            },
                                            prompt: {
                                                type: 'string',
                                                description: 'Text prompt used for generation',
                                            },
                                            style: {
                                                type: 'string',
                                                description: 'Art style used for generation',
                                            },
                                            createdAt: {
                                                type: 'string',
                                                format: 'date-time',
                                                description: 'Generation creation timestamp',
                                            },
                                            status: {
                                                type: 'string',
                                                description: 'Generation status',
                                            },
                                        },
                                    },
                                },
                                pagination: {
                                    type: 'object',
                                    properties: {
                                        total: {
                                            type: 'integer',
                                            description: 'Total number of generations',
                                        },
                                        page: {
                                            type: 'integer',
                                            description: 'Current page number',
                                        },
                                        limit: {
                                            type: 'integer',
                                            description: 'Number of items per page',
                                        },
                                        totalPages: {
                                            type: 'integer',
                                            description: 'Total number of pages',
                                        },
                                        hasNext: {
                                            type: 'boolean',
                                            description: 'Whether there is a next page',
                                        },
                                        hasPrevious: {
                                            type: 'boolean',
                                            description: 'Whether there is a previous page',
                                        },
                                    },
                                },
                            },
                        },
                    },
                },
                ErrorResponse: {
                    type: 'object',
                    properties: {
                        success: {
                            type: 'boolean',
                            example: false,
                        },
                        message: {
                            type: 'string',
                            description: 'Error message',
                        },
                        errors: {
                            type: 'array',
                            items: {
                                type: 'string',
                            },
                            description: 'Array of validation errors',
                        },
                    },
                },
            },
        },
        security: [
            {
                bearerAuth: [],
            },
        ],
    },
    apis: ['./src/routes/*.ts', './src/controllers/*.ts'], // paths to files containing OpenAPI definitions
};

const specs = swaggerJsdoc(options);

export const setupSwagger = (app: Express): void => {
    app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs, {
        explorer: true,
        customCss: '.swagger-ui .topbar { display: none }',
        customSiteTitle: 'Video Provider API Documentation',
    }));

    // Serve the OpenAPI spec as JSON
    app.get('/api-docs.json', (_req, res) => {
        res.setHeader('Content-Type', 'application/json');
        res.send(specs);
    });
};
