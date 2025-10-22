# Video Provider Frontend

A modern React application built with TypeScript, Redux Toolkit, and Tailwind CSS for video management and streaming.

## Features

- **Authentication**: Login and registration with form validation
- **Dashboard**: Overview of videos with statistics and recent activity
- **Profile Management**: User profile settings and account information
- **Responsive Design**: Mobile-first design with Tailwind CSS
- **State Management**: Redux Toolkit for global state management
- **API Integration**: Axios-based API client with error handling
- **Form Validation**: Custom validation utilities
- **Testing**: Vitest and React Testing Library for unit tests

## Tech Stack

- **React 19** - UI library
- **TypeScript** - Type safety
- **Redux Toolkit** - State management
- **React Router** - Client-side routing
- **Tailwind CSS** - Styling
- **Axios** - HTTP client
- **Vitest** - Testing framework
- **React Testing Library** - Component testing

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Create environment file:
```bash
cp .env.example .env.local
```

3. Update the API base URL in `.env.local`:
```
VITE_API_BASE_URL=http://localhost:3000/api
```

### Development

Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:5173`

### Building

Build for production:
```bash
npm run build
```

### Testing

Run tests:
```bash
npm test
```

Run tests with UI:
```bash
npm run test:ui
```

## Project Structure

```
src/
├── components/
│   ├── shared/           # Reusable UI components
│   │   ├── Input.tsx
│   │   ├── Button.tsx
│   │   ├── Table.tsx
│   │   └── Snackbar.tsx
│   ├── Navbar.tsx        # Navigation component
│   ├── Notification.tsx  # Global notification system
│   └── ProtectedRoute.tsx # Route protection
├── pages/
│   ├── auth/             # Authentication pages
│   │   ├── Login.tsx
│   │   └── Register.tsx
│   ├── dashboard/        # Dashboard page
│   └── Profile.tsx       # Profile page
├── store/                # Redux store
│   ├── slices/           # Redux slices
│   └── hooks.ts          # Typed hooks
├── utils/                # Utility functions
│   ├── api.ts           # API client
│   └── validation.ts    # Form validation
├── types/               # TypeScript types
└── test/               # Test setup
```

## Components

### Shared Components

- **Input**: Form input with validation and error handling
- **Button**: Reusable button with multiple variants
- **Table**: Data table with sorting and pagination
- **Snackbar**: Toast notifications
- **Field**: Form field wrapper with label and error display
- **Select**: Dropdown select component

### Pages

- **Login**: User authentication
- **Register**: User registration
- **Dashboard**: Main dashboard with video statistics
- **Profile**: User profile management

## API Integration

The application uses a centralized API client (`utils/api.ts`) with:
- Automatic token management
- Request/response interceptors
- Error handling
- TypeScript support

## State Management

Redux Toolkit is used for state management with:
- Auth slice for user authentication
- Typed hooks for type safety
- Local storage persistence
- Error handling

## Styling

Tailwind CSS is used for styling with:
- Custom component classes
- Responsive design
- Dark mode support (ready for implementation)
- Consistent design system

## Testing

Tests are written using:
- Vitest as the test runner
- React Testing Library for component testing
- Jest DOM matchers
- User event simulation

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new features
5. Submit a pull request

## License

This project is licensed under the MIT License.