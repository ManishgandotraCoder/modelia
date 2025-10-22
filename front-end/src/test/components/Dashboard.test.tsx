import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '../../test/utils/test-utils';
import { createMockUser, createMockFile, mockImageGenerationService } from '../../test/utils/test-utils';
import Dashboard from '../../pages/dashboard/Dashboard';
import { useImageGeneration } from '../../hooks/useGenerate';

// Mock the useImageGeneration hook
vi.mock('../../hooks/useGenerate', () => ({
    useImageGeneration: vi.fn(),
    STYLE_OPTIONS: [
        { value: 'realistic', label: 'Realistic' },
        { value: 'artistic', label: 'Artistic' },
        { value: 'cartoon', label: 'Cartoon' },
        { value: 'abstract', label: 'Abstract' },
        { value: 'vintage', label: 'Vintage' }
    ],
    MAX_RETRIES: 3
}));
vi.mock('../../services/imageGeneration', () => ({
    imageGenerationService: mockImageGenerationService
}));

// Mock the auth slice
vi.mock('../../store/hooks', () => ({
    useAppDispatch: () => vi.fn(),
    useAppSelector: (selector: any) => selector({
        auth: {
            user: createMockUser(),
            isAuthenticated: true,
            loading: false
        }
    })
}));

// Mock react-router-dom
vi.mock('react-router-dom', async () => {
    const actual = await vi.importActual('react-router-dom');
    return {
        ...actual,
        useNavigate: () => vi.fn()
    };
});

describe('Dashboard Component', () => {
    let mockUseImageGeneration: any;

    const createMockReturnValue = (overrides: any = {}) => ({
        isGenerating: false,
        isAborted: false,
        error: null,
        retryCount: 0,
        currentGeneration: null,
        pastGenerations: [],
        pagination: null,
        selectedImage: null,
        imagePreview: null,
        prompt: '',
        style: 'realistic',
        setSelectedImage: vi.fn(),
        setPrompt: vi.fn(),
        setStyle: vi.fn(),
        generateImage: vi.fn(),
        abortGeneration: vi.fn(),
        retryGeneration: vi.fn(),
        loadPastGenerations: vi.fn(),
        loadNextPage: vi.fn(),
        loadPreviousPage: vi.fn(),
        restoreGeneration: vi.fn(),
        clearError: vi.fn(),
        reset: vi.fn(),
        ...overrides
    });

    beforeEach(async () => {
        vi.clearAllMocks();

        // Get the mocked hook
        const useGenerateModule = await import('../../hooks/useGenerate');
        mockUseImageGeneration = useGenerateModule.useImageGeneration;

        // Default mock implementation
        mockUseImageGeneration.mockReturnValue(createMockReturnValue());
    });

    it('should render dashboard with user welcome message', () => {
        render(<Dashboard />);

        expect(screen.getByText('AI Studio')).toBeInTheDocument();
        expect(screen.getByText(/Welcome back, Test User!/)).toBeInTheDocument();
    });

    it('should render image upload component', () => {
        render(<Dashboard />);

        expect(screen.getByText('Create New Image')).toBeInTheDocument();
        expect(screen.getByLabelText(/Prompt/)).toBeInTheDocument();
        expect(screen.getByLabelText(/Style/)).toBeInTheDocument();
    });

    it('should render generate button as disabled when no image selected', () => {
        render(<Dashboard />);

        const generateButton = screen.getByRole('button', { name: /Generate Image/i });
        expect(generateButton).toBeDisabled();
    });

    it('should enable generate button when image and prompt are provided', () => {
        const mockFile = createMockFile();

        mockUseImageGeneration.mockReturnValue(createMockReturnValue({
            selectedImage: mockFile,
            prompt: 'Test prompt',
            imagePreview: 'mock-preview-url'
        }));

        render(<Dashboard />);

        const generateButton = screen.getByRole('button', { name: /Generate Image/i });
        expect(generateButton).toBeEnabled();
    });

    it('should show loading state during generation', () => {
        mockUseImageGeneration.mockReturnValue(createMockReturnValue({
            isGenerating: true,
            selectedImage: createMockFile(),
            prompt: 'Test prompt'
        }));

        render(<Dashboard />);

        expect(screen.getByText('Generating your image...')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /Abort Generation/i })).toBeInTheDocument();
    });

    it('should show abort button during generation', () => {
        mockUseImageGeneration.mockReturnValue(createMockReturnValue({
            isGenerating: true,
            selectedImage: createMockFile(),
            prompt: 'Test prompt'
        }));

        render(<Dashboard />);

        const abortButton = screen.getByRole('button', { name: /Abort Generation/i });
        expect(abortButton).toBeInTheDocument();

        fireEvent.click(abortButton);
        expect(mockUseImageGeneration().abortGeneration).toHaveBeenCalled();
    });

    it('should display error message when generation fails', () => {
        const mockError = {
            message: 'Model overloaded',
            code: 'GENERATION_FAILED',
            retryable: true
        };

        mockUseImageGeneration.mockReturnValue(createMockReturnValue({
            error: mockError,
            retryCount: 1
        }));

        render(<Dashboard />);

        expect(screen.getByText('Model overloaded')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /Retry/i })).toBeInTheDocument();
    });

    it('should show retry button with correct count', () => {
        const mockError = {
            message: 'Model overloaded',
            code: 'GENERATION_FAILED',
            retryable: true
        };

        mockUseImageGeneration.mockReturnValue(createMockReturnValue({
            error: mockError,
            retryCount: 2
        }));

        render(<Dashboard />);

        expect(screen.getByRole('button', { name: /Retry/ })).toBeInTheDocument();
    });

    it('should call retry generation when retry button is clicked', () => {
        const mockError = {
            message: 'Model overloaded',
            code: 'GENERATION_FAILED',
            retryable: true
        };

        mockUseImageGeneration.mockReturnValue(createMockReturnValue({
            error: mockError,
            retryCount: 1
        }));

        render(<Dashboard />);

        const retryButton = screen.getByRole('button', { name: /Retry/i });
        fireEvent.click(retryButton);

        expect(mockUseImageGeneration().retryGeneration).toHaveBeenCalled();
    });

    it('should display generated image when generation completes', () => {
        const mockGeneration = {
            id: 'gen-123',
            imageUrl: 'https://example.com/image.jpg',
            prompt: 'Test prompt',
            style: 'realistic',
            createdAt: '2023-01-01T00:00:00Z',
            status: 'completed'
        };

        mockUseImageGeneration.mockReturnValue(createMockReturnValue({
            currentGeneration: mockGeneration
        }));

        render(<Dashboard />);

        expect(screen.getByText('Generated Image')).toBeInTheDocument();
        expect(screen.getByAltText('Test prompt')).toBeInTheDocument();
        expect(screen.getByText('Test prompt')).toBeInTheDocument();
        expect(screen.getByText('realistic')).toBeInTheDocument();
    });

    it('should display recent generations', () => {
        const mockGenerations = [
            {
                id: 'gen-1',
                imageUrl: 'https://example.com/image1.jpg',
                thumbnailUrl: 'https://example.com/thumb1.jpg',
                prompt: 'Test prompt 1',
                style: 'realistic',
                createdAt: '2023-01-01T00:00:00Z'
            },
            {
                id: 'gen-2',
                imageUrl: 'https://example.com/image2.jpg',
                thumbnailUrl: 'https://example.com/thumb2.jpg',
                prompt: 'Test prompt 2',
                style: 'artistic',
                createdAt: '2023-01-02T00:00:00Z'
            }
        ];

        mockUseImageGeneration.mockReturnValue(createMockReturnValue({
            pastGenerations: mockGenerations
        }));

        render(<Dashboard />);

        expect(screen.getByText('Recent Generations')).toBeInTheDocument();
        expect(screen.getByText('Test prompt 1')).toBeInTheDocument();
        expect(screen.getByText('Test prompt 2')).toBeInTheDocument();
    });

    it('should show empty state when no generations exist', () => {
        mockUseImageGeneration.mockReturnValue(createMockReturnValue({
            pastGenerations: []
        }));

        render(<Dashboard />);

        expect(screen.getByText('No generations yet')).toBeInTheDocument();
        expect(screen.getByText('Your generated images will appear here')).toBeInTheDocument();
    });

    it('should call restoreGeneration when clicking on past generation', () => {
        const mockGenerations = [
            {
                id: 'gen-1',
                imageUrl: 'https://example.com/image1.jpg',
                thumbnailUrl: 'https://example.com/thumb1.jpg',
                prompt: 'Test prompt 1',
                style: 'realistic',
                createdAt: '2023-01-01T00:00:00Z'
            }
        ];

        mockUseImageGeneration.mockReturnValue(createMockReturnValue({
            pastGenerations: mockGenerations
        }));

        render(<Dashboard />);

        const generationCard = screen.getByText('Test prompt 1').closest('div');
        fireEvent.click(generationCard!);

        expect(mockUseImageGeneration().restoreGeneration).toHaveBeenCalledWith(mockGenerations[0]);
    });

    it('should show aborted state when generation is aborted', () => {
        mockUseImageGeneration.mockReturnValue(createMockReturnValue({
            isAborted: true
        }));

        render(<Dashboard />);

        expect(screen.getByText('Generation cancelled')).toBeInTheDocument();
    });

    it('should call generateImage when generate button is clicked', () => {
        const mockFile = createMockFile();

        mockUseImageGeneration.mockReturnValue(createMockReturnValue({
            selectedImage: mockFile,
            prompt: 'Test prompt',
            imagePreview: 'mock-preview-url'
        }));

        render(<Dashboard />);

        const generateButton = screen.getByRole('button', { name: /Generate Image/i });
        fireEvent.click(generateButton);

        expect(mockUseImageGeneration().generateImage).toHaveBeenCalled();
    });

    it('should update prompt when input changes', () => {
        render(<Dashboard />);

        const promptInput = screen.getByLabelText(/Prompt/);
        fireEvent.change(promptInput, { target: { value: 'New prompt' } });

        expect(mockUseImageGeneration().setPrompt).toHaveBeenCalledWith('New prompt');
    });

    it('should update style when select changes', () => {
        render(<Dashboard />);

        const styleSelect = screen.getByLabelText(/Style/);
        fireEvent.change(styleSelect, { target: { value: 'artistic' } });

        expect(mockUseImageGeneration().setStyle).toHaveBeenCalledWith('artistic');
    });
});
