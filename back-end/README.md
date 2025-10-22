# Video Provider Backend

A robust TypeScript backend API for video and image generation services with authentication, built with Express.js, Prisma, and PostgreSQL.

## 🏗️ Architecture

### Folder Structure
```
src/
├── config/          # Configuration files
├── constants/       # Application constants
├── controllers/     # Route controllers
├── lib/            # External library configurations
├── middleware/      # Express middleware
├── models/         # Database models
├── routes/         # API routes
├── services/       # Business logic
├── types/          # TypeScript type definitions
├── utils/          # Utility functions
├── validation/     # Input validation schemas
├── app.ts          # Express app configuration
└── server.ts       # Server entry point
```

## 🚀 Features

- **TypeScript Strict Mode**: Full type safety with strict TypeScript configuration
- **ESLint + Prettier**: Code quality and formatting
- **Docker Support**: Containerized deployment
- **Authentication**: JWT-based auth with refresh tokens
- **Database**: PostgreSQL with Prisma ORM
- **Validation**: Joi schema validation
- **Error Handling**: Centralized error handling
- **Logging**: Winston logger integration

## 🛠️ Development Setup

### Prerequisites
- Node.js 18+
- PostgreSQL 15+
- Docker (optional)

### Installation

1. **Clone and install dependencies**
   ```bash
   cd back-end
   npm install
   ```

2. **Environment setup**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

3. **Database setup**
   ```bash
   npm run db:generate
   npm run db:migrate
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

### Available Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Lint and fix code
- `npm run lint:check` - Check linting without fixing
- `npm run format` - Format code with Prettier
- `npm run format:check` - Check formatting
- `npm run type-check` - Type check without compilation
- `npm run clean` - Clean build directory
- `npm run db:generate` - Generate Prisma client
- `npm run db:push` - Push schema to database
- `npm run db:migrate` - Run database migrations
- `npm run db:studio` - Open Prisma Studio

## 🐳 Docker

### Using Docker Compose (Recommended)
```bash
# From project root
docker-compose up -d
```

### Manual Docker Build
```bash
# Build image
npm run docker:build

# Run container
npm run docker:run
```

## 📝 API Documentation

### Authentication Endpoints
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - User logout

### Image Generation Endpoints
- `POST /api/image-generation/generate` - Generate image from prompt
- `POST /api/image-generation/upload` - Upload image
- `GET /api/generations` - Get user's generations

## 🔧 Configuration

### Environment Variables
```env
NODE_ENV=development
PORT=3000
DATABASE_URL=postgresql://user:password@localhost:5432/video_provider
JWT_SECRET=your-jwt-secret
JWT_REFRESH_SECRET=your-refresh-secret
```

### TypeScript Configuration
- Strict mode enabled
- All strict type checking options enabled
- Source maps for debugging
- Declaration files generated

### ESLint Configuration
- TypeScript-specific rules
- Import organization
- Code quality rules
- Prettier integration

## 🧪 Testing

```bash
# Run tests (when implemented)
npm test

# Run tests with coverage
npm run test:coverage
```

## 📦 Production Deployment

1. **Build the application**
   ```bash
   npm run build
   ```

2. **Start production server**
   ```bash
   npm start
   ```

3. **Using Docker**
   ```bash
   docker-compose -f docker-compose.prod.yml up -d
   ```

## 🤝 Contributing

1. Follow the established folder structure
2. Use TypeScript strict mode
3. Run linting and formatting before commits
4. Write meaningful commit messages
5. Add tests for new features

## 📄 License

ISC

