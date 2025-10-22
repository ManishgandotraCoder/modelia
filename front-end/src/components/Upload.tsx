import React, { useRef, useState } from 'react';
import { resizeImage, isValidImage, getFileSizeMB, formatFileSize } from '../utils/imageResize';

interface ImageUploadProps {
    selectedImage: File | null;
    imagePreview: string | null;
    onImageSelect: (file: File | null) => void;
    error?: string;
    disabled?: boolean;
}

const ImageUpload: React.FC<ImageUploadProps> = ({
    selectedImage,
    imagePreview,
    onImageSelect,
    error,
    disabled = false
}) => {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isResizing, setIsResizing] = useState(false);
    const [resizeProgress, setResizeProgress] = useState(0);

    const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0] || null;

        if (!file) {
            onImageSelect(null);
            return;
        }

        if (disabled) {
            return;
        }

        // Validate file type
        if (!isValidImage(file)) {
            alert('Please select a valid image file (JPEG, PNG, or WebP)');
            return;
        }

        // Check file size (10MB limit)
        if (getFileSizeMB(file) > 10) {
            alert('File size must be less than 10MB');
            return;
        }

        try {
            setIsResizing(true);
            setResizeProgress(0);

            // Simulate progress for better UX
            const progressInterval = setInterval(() => {
                setResizeProgress(prev => Math.min(prev + 10, 90));
            }, 100);

            // Resize image to max width 1920px
            const resizedFile = await resizeImage(file, {
                maxWidth: 1920,
                maxHeight: 1920,
                quality: 0.8,
                format: 'jpeg'
            });

            clearInterval(progressInterval);
            setResizeProgress(100);

            // Small delay to show completion
            setTimeout(() => {
                onImageSelect(resizedFile);
                setIsResizing(false);
                setResizeProgress(0);
            }, 200);

        } catch (error) {
            console.error('Error resizing image:', error);
            alert('Failed to process image. Please try again.');
            setIsResizing(false);
            setResizeProgress(0);
        }
    };

    const handleDrop = async (event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        const file = event.dataTransfer.files[0];
        if (file) {
            // Create a synthetic event to reuse the file selection logic
            const syntheticEvent = {
                target: { files: [file] }
            } as React.ChangeEvent<HTMLInputElement>;
            await handleFileSelect(syntheticEvent);
        }
    };

    const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault();
    };

    const handleRemoveImage = () => {
        onImageSelect(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    return (
        <div className="w-full">
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                Upload Image
                <span className="text-red-500 ml-1">*</span>
            </label>

            <div
                className={`
                    relative border-2 border-dashed rounded-xl p-6 text-center transition-all duration-200
                    ${error
                        ? 'border-red-300 dark:border-red-600 bg-red-50 dark:bg-red-900/20'
                        : selectedImage
                            ? 'border-green-300 dark:border-green-600 bg-green-50 dark:bg-green-900/20'
                            : 'border-gray-300 dark:border-gray-600 hover:border-primary-400 dark:hover:border-primary-500 hover:bg-gray-50 dark:hover:bg-gray-800'
                    }
                    ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                `}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onClick={() => !disabled && fileInputRef.current?.click()}
            >
                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png"
                    onChange={handleFileSelect}
                    className="hidden"
                    disabled={disabled}
                />

                {isResizing ? (
                    <div className="space-y-4">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
                        <div className="space-y-2">
                            <p className="text-sm font-medium text-gray-700">Processing image...</p>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                                <div
                                    className="bg-primary-600 h-2 rounded-full transition-all duration-300 ease-out"
                                    style={{ width: `${resizeProgress}%` }}
                                ></div>
                            </div>
                            <p className="text-xs text-gray-500">Resizing to max width 1920px</p>
                        </div>
                    </div>
                ) : imagePreview ? (
                    <div className="relative">
                        <img
                            src={imagePreview}
                            alt="Preview"
                            className="max-h-64 mx-auto rounded-lg shadow-md"
                        />
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                handleRemoveImage();
                            }}
                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm hover:bg-red-600 transition-colors"
                            disabled={disabled}
                        >
                            ×
                        </button>
                        {selectedImage && (
                            <div className="mt-3 text-xs text-gray-500 dark:text-gray-400 space-y-1">
                                <p><span className="font-medium">Original:</span> {formatFileSize(selectedImage.size)}</p>
                                <p><span className="font-medium">Optimized:</span> {formatFileSize(selectedImage.size)}</p>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="space-y-2">
                        <svg
                            className="mx-auto h-12 w-12 text-gray-400 dark:text-gray-500"
                            stroke="currentColor"
                            fill="none"
                            viewBox="0 0 48 48"
                        >
                            <path
                                d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                                strokeWidth={2}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </svg>
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                            <span className="font-medium text-primary-600 dark:text-primary-400 hover:text-primary-500 dark:hover:text-primary-300">
                                Click to upload
                            </span>
                            {' '}or drag and drop
                        </div>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                            PNG, JPG, WebP up to 10MB (auto-resized to 1920px max width)
                        </p>
                    </div>
                )}
            </div>

            {error && (
                <div className="mt-2 flex items-center space-x-1">
                    <svg className="w-4 h-4 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    <p className="text-sm text-red-600">{error}</p>
                </div>
            )}
        </div>
    );
};

export default ImageUpload;
