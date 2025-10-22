import { render, RenderOptions } from '@testing-library/react';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import { ReactElement } from 'react';
import { store } from '../../store';
import authReducer from '../../store/slices/authSlice';

// Create a test store with initial state
export const createTestStore = (preloadedState = {}) => {
    return configureStore({
        reducer: {
            auth: authReducer
        },
        preloadedState,
        middleware: (getDefaultMiddleware) =>
            getDefaultMiddleware({
                serializableCheck: {
                    ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
                },
            }),
    });
};

// Custom render function that includes providers
const AllTheProviders = ({ children, store: testStore = store }: { children: React.ReactNode; store?: any }) => {
    return (
        <Provider store={testStore}>
            <BrowserRouter>
                {children}
            </BrowserRouter>
        </Provider>
    );
};

const customRender = (
    ui: ReactElement,
    options?: Omit<RenderOptions, 'wrapper'> & { store?: any }
) => render(ui, { wrapper: (props) => <AllTheProviders {...props} store={options?.store} />, ...options });

// Re-export everything
export * from '@testing-library/react';
export { customRender as render };

// Test data factories
export const createMockUser = (overrides = {}) => ({
    id: 'user-123',
    email: 'test@example.com',
    name: 'Test User',
    createdAt: '2023-01-01T00:00:00Z',
    updatedAt: '2023-01-01T00:00:00Z',
    ...overrides
});

export const createMockGeneration = (overrides = {}) => ({
    id: 'gen-123',
    imageUrl: 'https://picsum.photos/512/512?random=1234567890',
    thumbnailUrl: 'https://picsum.photos/256/256?random=1234567890',
    prompt: 'A beautiful sunset over mountains',
    style: 'realistic',
    createdAt: '2023-01-01T00:00:00Z',
    status: 'completed',
    ...overrides
});

export const createMockFile = (name = 'test.jpg', type = 'image/jpeg', size = 1024) => {
    const file = new File(['test content'], name, { type });
    Object.defineProperty(file, 'size', { value: size });
    return file;
};

// Mock image generation service
export const mockImageGenerationService = {
    generateImage: vi.fn(),
    getGenerations: vi.fn(),
    validateImageFile: vi.fn(() => ({ valid: true })),
    createImagePreview: vi.fn(() => 'mock-preview-url'),
    revokeImagePreview: vi.fn(),
    abortGeneration: vi.fn()
};

// Mock auth service
export const mockAuthService = {
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
    getCurrentUser: vi.fn()
};
