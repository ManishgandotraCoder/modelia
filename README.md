# Video Provider

A full-stack application for video and image generation services with authentication, built with TypeScript, Express.js, React, and PostgreSQL.

## 🏗️ Project Structure

```
video-provider/
├── back-end/           # Node.js/Express API
│   ├── src/
│   │   ├── config/     # Configuration files
│   │   ├── constants/  # Application constants
│   │   ├── controllers/# Route controllers
│   │   ├── lib/        # External library configs
│   │   ├── middleware/ # Express middleware
│   │   ├── models/     # Database models
│   │   ├── routes/     # API routes
│   │   ├── services/   # Business logic
│   │   ├── types/      # TypeScript types
│   │   ├── utils/      # Utility functions
│   │   └── validation/ # Input validation
│   ├── prisma/         # Database schema & migrations
│   └── Dockerfile      # Backend container config
├── front-end/          # React application
│   ├── src/
│   │   ├── components/ # React components
│   │   ├── pages/      # Page components
│   │   ├── services/   # API services
│   │   ├── store/      # State management
│   │   └── utils/      # Utility functions
│   └── Dockerfile      # Frontend container config
├── e2e/                # End-to-End tests
│   ├── tests/          # Playwright test files
│   ├── test-data/      # Test images and files
│   └── playwright.config.ts # E2E configuration
├── .github/workflows/  # CI/CD workflows
└── docker-compose.yml  # Multi-container setup
```

## 🚀 Quick Start

### Prerequisites
- Docker and Docker Compose
- Node.js 18+ (for local development)

### Using Docker (Recommended)

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd video-provider
   ```

2. **Start all services**
   ```bash
   docker-compose up -d
   ```

3. **Access the application**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:3000
   - Database: localhost:5432

### Local Development

1. **Backend Setup**
   ```bash
   cd back-end
   npm install
   cp env.example .env
   # Edit .env with your configuration
   npm run db:generate
   npm run db:migrate
   npm run dev
   ```

2. **Frontend Setup**
   ```bash
   cd front-end
   npm install
   npm run dev
   ```

## 🛠️ Development Commands

### Backend
```bash
cd back-end

# Development
npm run dev              # Start dev server
npm run build            # Build for production
npm run start            # Start production server

# Code Quality
npm run lint             # Lint and fix code
npm run lint:check       # Check linting
npm run format           # Format code
npm run format:check     # Check formatting
npm run type-check       # Type check

# Database
npm run db:generate      # Generate Prisma client
npm run db:push          # Push schema to DB
npm run db:migrate       # Run migrations
npm run db:studio        # Open Prisma Studio

# Docker
npm run docker:build     # Build Docker image
npm run docker:run       # Run Docker container
```

### Frontend
```bash
cd front-end

# Development
npm run dev              # Start dev server
npm run build            # Build for production
npm run preview          # Preview production build

# Code Quality
npm run lint             # Lint and fix code
npm run format           # Format code
```

## 🐳 Docker Services

### Production
```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### Development
```bash
# Start with development overrides
docker-compose -f docker-compose.dev.yml up -d
```

## 📝 API Documentation

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/refresh` - Refresh token
- `POST /api/auth/logout` - User logout

### Image Generation
- `POST /api/image-generation/generate` - Generate image
- `POST /api/image-generation/upload` - Upload image
- `GET /api/generations` - Get user generations

## 🔧 Configuration

### Environment Variables

#### Backend (.env)
```env
NODE_ENV=development
PORT=3000
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/video_provider
JWT_SECRET=your-jwt-secret
JWT_REFRESH_SECRET=your-refresh-secret
CORS_ORIGIN=http://localhost:5173
```

#### Frontend
- Vite configuration in `vite.config.ts`
- Environment variables prefixed with `VITE_`

## 🧪 Testing

### Unit Tests
```bash
# Backend tests
cd back-end
npm test

# Frontend tests
cd front-end
npm test
```

### E2E Tests
```bash
# Install E2E dependencies
cd e2e
npm install

# Install Playwright browsers
npx playwright install --with-deps

# Create test data
node create-test-images.js

# Run E2E tests
npm test

# Run with coverage
npm run test:coverage

# Run with UI mode
npm run test:ui
```

### Test Coverage
- **Unit Tests**: Backend and frontend unit test coverage
- **E2E Tests**: Complete user journey testing with Playwright
- **Coverage Reports**: Available in `coverage/` directories
- **CI/CD Integration**: Automated testing on pull requests

### E2E Test Scenarios
1. **Signup** → User registration with validation
2. **Login** → Authentication flow with error handling  
3. **Upload** → Image upload with validation
4. **Generate** → AI image generation with retry/abort
5. **View History** → Display generation history
6. **Restore** → Restore previous generations

See [E2E Testing Documentation](e2e/README.md) for detailed information.

## 📦 Production Deployment

1. **Build and deploy with Docker**
   ```bash
   docker-compose -f docker-compose.prod.yml up -d
   ```

2. **Manual deployment**
   ```bash
   # Backend
   cd back-end
   npm run build
   npm start

   # Frontend
   cd front-end
   npm run build
   # Serve dist/ with your preferred server
   ```

## 🏗️ Architecture Features

### Backend
- **TypeScript Strict Mode**: Full type safety
- **ESLint + Prettier**: Code quality and formatting
- **Prisma ORM**: Type-safe database access
- **JWT Authentication**: Secure user authentication
- **Input Validation**: Joi schema validation
- **Error Handling**: Centralized error management
- **Logging**: Winston logger integration

### Frontend
- **React 18**: Modern React with hooks
- **TypeScript**: Type-safe development
- **Vite**: Fast build tool and dev server
- **Tailwind CSS**: Utility-first styling
- **State Management**: Redux Toolkit
- **API Integration**: Axios for HTTP requests

### Database
- **PostgreSQL**: Robust relational database
- **Prisma**: Modern ORM with type safety
- **Migrations**: Version-controlled schema changes

## 🤝 Contributing

1. Follow the established folder structure
2. Use TypeScript strict mode
3. Run linting and formatting before commits
4. Write meaningful commit messages
5. Add tests for new features

## 📄 License

ISC
