import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '../../test/utils/test-utils';
import { createMockFile } from '../../test/utils/test-utils';
import ImageUpload from '../../components/Upload';
import * as imageResizeUtils from '../../utils/imageResize';

// Mock the image resize utilities
vi.mock('../../utils/imageResize', () => ({
    resizeImage: vi.fn(),
    isValidImage: vi.fn(),
    getFileSizeMB: vi.fn(),
    formatFileSize: vi.fn()
}));

describe('ImageUpload Component', () => {
    const mockOnImageSelect = vi.fn();
    const mockImageResizeUtils = vi.mocked(imageResizeUtils);

    beforeEach(() => {
        vi.clearAllMocks();

        // Default mock implementations
        mockImageResizeUtils.isValidImage.mockReturnValue(true);
        mockImageResizeUtils.getFileSizeMB.mockReturnValue(1); // 1MB
        mockImageResizeUtils.formatFileSize.mockReturnValue('1.0 MB');
        mockImageResizeUtils.resizeImage.mockResolvedValue(createMockFile());
    });

    it('should render upload area when no image selected', () => {
        render(
            <ImageUpload
                selectedImage={null}
                imagePreview={null}
                onImageSelect={mockOnImageSelect}
            />
        );

        expect(screen.getByText('Upload Image')).toBeInTheDocument();
        expect(screen.getByText('Click to upload')).toBeInTheDocument();
        expect(screen.getByText('or drag and drop')).toBeInTheDocument();
        expect(screen.getByText('PNG, JPG, WebP up to 10MB (auto-resized to 1920px max width)')).toBeInTheDocument();
    });

    it('should render image preview when image is selected', () => {
        const mockFile = createMockFile();
        const mockPreview = 'data:image/jpeg;base64,mock-preview';

        render(
            <ImageUpload
                selectedImage={mockFile}
                imagePreview={mockPreview}
                onImageSelect={mockOnImageSelect}
            />
        );

        expect(screen.getByAltText('Preview')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: '×' })).toBeInTheDocument();
        expect(screen.getByText('Original:')).toBeInTheDocument();
        expect(screen.getByText('Optimized:')).toBeInTheDocument();
    });

    it('should handle file selection', async () => {
        const mockFile = createMockFile();
        const mockResizedFile = createMockFile('resized.jpg');

        mockImageResizeUtils.resizeImage.mockResolvedValue(mockResizedFile);

        render(
            <ImageUpload
                selectedImage={null}
                imagePreview={null}
                onImageSelect={mockOnImageSelect}
            />
        );

        const input = document.querySelector('input[type="file"]') as HTMLInputElement;

        fireEvent.change(input, { target: { files: [mockFile] } });

        await waitFor(() => {
            expect(mockImageResizeUtils.isValidImage).toHaveBeenCalledWith(mockFile);
            expect(mockImageResizeUtils.getFileSizeMB).toHaveBeenCalledWith(mockFile);
            expect(mockImageResizeUtils.resizeImage).toHaveBeenCalledWith(mockFile, {
                maxWidth: 1920,
                maxHeight: 1920,
                quality: 0.8,
                format: 'jpeg'
            });
        });

        await waitFor(() => {
            expect(mockOnImageSelect).toHaveBeenCalledWith(mockResizedFile);
        });
    });

    it('should reject invalid file type', async () => {
        const mockFile = createMockFile('test.txt', 'text/plain');

        mockImageResizeUtils.isValidImage.mockReturnValue(false);

        // Mock alert
        const mockAlert = vi.spyOn(window, 'alert').mockImplementation(() => { });

        render(
            <ImageUpload
                selectedImage={null}
                imagePreview={null}
                onImageSelect={mockOnImageSelect}
            />
        );

        const input = document.querySelector('input[type="file"]') as HTMLInputElement;
        fireEvent.change(input, { target: { files: [mockFile] } });

        await waitFor(() => {
            expect(mockAlert).toHaveBeenCalledWith('Please select a valid image file (JPEG, PNG, or WebP)');
            expect(mockOnImageSelect).not.toHaveBeenCalled();
        });

        mockAlert.mockRestore();
    });

    it('should reject file that is too large', async () => {
        const mockFile = createMockFile();

        mockImageResizeUtils.getFileSizeMB.mockReturnValue(15); // 15MB

        // Mock alert
        const mockAlert = vi.spyOn(window, 'alert').mockImplementation(() => { });

        render(
            <ImageUpload
                selectedImage={null}
                imagePreview={null}
                onImageSelect={mockOnImageSelect}
            />
        );

        const input = document.querySelector('input[type="file"]') as HTMLInputElement;
        fireEvent.change(input, { target: { files: [mockFile] } });

        await waitFor(() => {
            expect(mockAlert).toHaveBeenCalledWith('File size must be less than 10MB');
            expect(mockOnImageSelect).not.toHaveBeenCalled();
        });

        mockAlert.mockRestore();
    });

    it('should show processing state during resize', async () => {
        const mockFile = createMockFile();

        // Make resizeImage take some time
        mockImageResizeUtils.resizeImage.mockImplementation(
            () => new Promise(resolve => setTimeout(() => resolve(createMockFile()), 100))
        );

        render(
            <ImageUpload
                selectedImage={null}
                imagePreview={null}
                onImageSelect={mockOnImageSelect}
            />
        );

        const input = document.querySelector('input[type="file"]') as HTMLInputElement;
        fireEvent.change(input, { target: { files: [mockFile] } });

        await waitFor(() => {
            expect(screen.getByText('Processing image...')).toBeInTheDocument();
            expect(screen.getByText('Resizing to max width 1920px')).toBeInTheDocument();
        });
    });

    it('should handle resize error', async () => {
        const mockFile = createMockFile();
        const mockError = new Error('Resize failed');

        mockImageResizeUtils.resizeImage.mockRejectedValue(mockError);

        // Mock alert and console.error
        const mockAlert = vi.spyOn(window, 'alert').mockImplementation(() => { });
        const mockConsoleError = vi.spyOn(console, 'error').mockImplementation(() => { });

        render(
            <ImageUpload
                selectedImage={null}
                imagePreview={null}
                onImageSelect={mockOnImageSelect}
            />
        );

        const input = document.querySelector('input[type="file"]') as HTMLInputElement;
        fireEvent.change(input, { target: { files: [mockFile] } });

        await waitFor(() => {
            expect(mockConsoleError).toHaveBeenCalledWith('Error resizing image:', mockError);
            expect(mockAlert).toHaveBeenCalledWith('Failed to process image. Please try again.');
            expect(mockOnImageSelect).not.toHaveBeenCalled();
        });

        mockAlert.mockRestore();
        mockConsoleError.mockRestore();
    });

    it('should handle drag and drop', async () => {
        const mockFile = createMockFile();
        const mockResizedFile = createMockFile('resized.jpg');

        mockImageResizeUtils.resizeImage.mockResolvedValue(mockResizedFile);

        render(
            <ImageUpload
                selectedImage={null}
                imagePreview={null}
                onImageSelect={mockOnImageSelect}
            />
        );

        const dropZone = screen.getByText('Click to upload').closest('div')!;

        fireEvent.drop(dropZone, {
            dataTransfer: {
                files: [mockFile]
            }
        });

        await waitFor(() => {
            expect(mockOnImageSelect).toHaveBeenCalledWith(mockResizedFile);
        });
    });

    it('should handle drag over event', () => {
        render(
            <ImageUpload
                selectedImage={null}
                imagePreview={null}
                onImageSelect={mockOnImageSelect}
            />
        );

        const dropZone = screen.getByText('Click to upload').closest('div')!;

        fireEvent.dragOver(dropZone, {
            dataTransfer: {
                files: []
            }
        });

        // Should not throw any errors
        expect(true).toBe(true);
    });

    it('should remove image when remove button is clicked', () => {
        const mockFile = createMockFile();
        const mockPreview = 'data:image/jpeg;base64,mock-preview';

        render(
            <ImageUpload
                selectedImage={mockFile}
                imagePreview={mockPreview}
                onImageSelect={mockOnImageSelect}
            />
        );

        const removeButton = screen.getByRole('button', { name: '×' });
        fireEvent.click(removeButton);

        expect(mockOnImageSelect).toHaveBeenCalledWith(null);
    });

    it('should be disabled when disabled prop is true', () => {
        render(
            <ImageUpload
                selectedImage={null}
                imagePreview={null}
                onImageSelect={mockOnImageSelect}
                disabled={true}
            />
        );

        const input = document.querySelector('input[type="file"]') as HTMLInputElement;
        expect(input).toBeDisabled();
    });

    it('should show error message when error prop is provided', () => {
        const errorMessage = 'File upload failed';

        render(
            <ImageUpload
                selectedImage={null}
                imagePreview={null}
                onImageSelect={mockOnImageSelect}
                error={errorMessage}
            />
        );

        expect(screen.getByText(errorMessage)).toBeInTheDocument();
    });

    it('should clear file input when removing image', () => {
        const mockFile = createMockFile();
        const mockPreview = 'data:image/jpeg;base64,mock-preview';

        render(
            <ImageUpload
                selectedImage={mockFile}
                imagePreview={mockPreview}
                onImageSelect={mockOnImageSelect}
            />
        );

        const removeButton = screen.getByRole('button', { name: '×' });
        fireEvent.click(removeButton);

        const input = document.querySelector('input[type="file"]') as HTMLInputElement;
        expect(input.value).toBe('');
    });

    it('should handle empty file selection', async () => {
        render(
            <ImageUpload
                selectedImage={null}
                imagePreview={null}
                onImageSelect={mockOnImageSelect}
            />
        );

        const input = document.querySelector('input[type="file"]') as HTMLInputElement;
        fireEvent.change(input, { target: { files: [] } });

        await waitFor(() => {
            expect(mockOnImageSelect).toHaveBeenCalledWith(null);
        });
    });

    it('should not process file when disabled', async () => {
        const mockFile = createMockFile();

        render(
            <ImageUpload
                selectedImage={null}
                imagePreview={null}
                onImageSelect={mockOnImageSelect}
                disabled={true}
            />
        );

        const input = document.querySelector('input[type="file"]') as HTMLInputElement;
        fireEvent.change(input, { target: { files: [mockFile] } });

        // Should not process the file when disabled
        expect(mockImageResizeUtils.isValidImage).not.toHaveBeenCalled();
        expect(mockOnImageSelect).not.toHaveBeenCalled();
    });
});
