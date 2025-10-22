/**
 * Utility functions for image resizing and optimization
 */

export interface ResizeOptions {
    maxWidth?: number;
    maxHeight?: number;
    quality?: number;
    format?: 'jpeg' | 'png' | 'webp';
}

/**
 * Resizes an image file to the specified dimensions while maintaining aspect ratio
 * @param file - The image file to resize
 * @param options - Resize options
 * @returns Promise<File> - The resized image file
 */
export const resizeImage = async (
    file: File,
    options: ResizeOptions = {}
): Promise<File> => {
    const {
        maxWidth = 1920,
        maxHeight = 1920,
        quality = 0.8,
        format = 'jpeg'
    } = options;

    return new Promise((resolve, reject) => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const img = new Image();

        img.onload = () => {
            // Calculate new dimensions while maintaining aspect ratio
            let { width, height } = img;

            if (width > maxWidth || height > maxHeight) {
                const aspectRatio = width / height;

                if (width > height) {
                    width = Math.min(maxWidth, width);
                    height = width / aspectRatio;
                } else {
                    height = Math.min(maxHeight, height);
                    width = height * aspectRatio;
                }
            }

            // Set canvas dimensions
            canvas.width = width;
            canvas.height = height;

            if (!ctx) {
                reject(new Error('Failed to get canvas context'));
                return;
            }

            // Draw the resized image
            ctx.drawImage(img, 0, 0, width, height);

            // Convert to blob and create new file
            canvas.toBlob(
                (blob) => {
                    if (!blob) {
                        reject(new Error('Failed to create blob'));
                        return;
                    }

                    const resizedFile = new File([blob], file.name, {
                        type: `image/${format}`,
                        lastModified: Date.now(),
                    });

                    resolve(resizedFile);
                },
                `image/${format}`,
                quality
            );
        };

        img.onerror = () => {
            reject(new Error('Failed to load image'));
        };

        img.src = URL.createObjectURL(file);
    });
};

/**
 * Validates if a file is a valid image
 * @param file - The file to validate
 * @returns boolean - True if valid image
 */
export const isValidImage = (file: File): boolean => {
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    return validTypes.includes(file.type);
};

/**
 * Gets file size in MB
 * @param file - The file to get size for
 * @returns number - File size in MB
 */
export const getFileSizeMB = (file: File): number => {
    return file.size / (1024 * 1024);
};

/**
 * Formats file size for display
 * @param bytes - File size in bytes
 * @returns string - Formatted file size
 */
export const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';

    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};
