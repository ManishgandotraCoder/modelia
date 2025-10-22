import React, { useEffect, Suspense } from 'react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { getCurrentUser } from '../../store/slices/authSlice';
import { useNavigate } from 'react-router-dom';
import { useImageGeneration, STYLE_OPTIONS, MAX_RETRIES } from '../../hooks/useGenerate';
import { Button, Input, Select } from '../../components/shared';
import ImageUpload from '../../components/Upload';
import GenerationError from '../../components/GenerationError';
import { motion, AnimatePresence } from 'framer-motion';

// Lazy load Navbar component
const Navbar = React.lazy(() => import('../../components/Navbar'));

// Loading fallback for Navbar
const NavbarFallback: React.FC = () => (
    <div className="animate-pulse bg-gray-200 dark:bg-gray-700 h-16 w-full"></div>
);

// Animation variants
const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            duration: 0.3,
            staggerChildren: 0.1
        }
    }
};

const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
        opacity: 1,
        y: 0,
        transition: {
            duration: 0.4,
            ease: "easeOut"
        }
    }
};

const cardVariants = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: {
        opacity: 1,
        scale: 1,
        transition: {
            duration: 0.3,
            ease: "easeOut"
        }
    }
};

const Dashboard: React.FC = () => {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const { user, isAuthenticated, loading } = useAppSelector((state) => state.auth);

    const {
        isGenerating,
        isAborted,
        error,
        retryCount,
        currentGeneration,
        pastGenerations,
        selectedImage,
        imagePreview,
        prompt,
        style,
        setSelectedImage,
        setPrompt,
        setStyle,
        generateImage,
        abortGeneration,
        retryGeneration,
        loadPastGenerations,
        restoreGeneration,
        clearError
    } = useImageGeneration();


    useEffect(() => {
        if (!isAuthenticated) {
            navigate('/login');
            return;
        }

        if (!user) {
            dispatch(getCurrentUser());
        }
    }, [isAuthenticated, user, navigate, dispatch]);

    // Load past generations on component mount
    useEffect(() => {
        if (isAuthenticated) {
            loadPastGenerations();
        }
    }, [isAuthenticated, loadPastGenerations]);

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
                <Suspense fallback={<NavbarFallback />}>
                    <Navbar />
                </Suspense>
                <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
                    <div className="px-4 py-6 sm:px-0">
                        <div className="flex items-center justify-center h-64">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
            <Suspense fallback={<NavbarFallback />}>
                <Navbar />
            </Suspense>
            <motion.div
                className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
            >
                <div className="px-4 py-6 sm:px-0">
                    <motion.div className="mb-8" variants={itemVariants}>
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">AI Studio</h1>
                        <p className="mt-2 text-gray-600 dark:text-gray-400">
                            Welcome back, {user?.name}! Generate amazing images with AI.
                        </p>
                    </motion.div>

                    {/* Image Upload Section - Full width when no image, 50% when image selected */}
                    <motion.div
                        className={`${selectedImage ? 'grid grid-cols-1 lg:grid-cols-2 gap-8' : ''}`}
                        layout
                        transition={{ duration: 0.3, ease: "easeInOut" }}
                    >
                        {/* Upload and Form Section */}
                        <motion.div className="space-y-6" variants={itemVariants}>
                            <motion.div
                                className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 transition-colors duration-200"
                                variants={cardVariants}
                                whileHover={{ scale: 1.02 }}
                                transition={{ duration: 0.2 }}
                            >
                                <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-6">Create New Image</h2>

                                {/* Image Upload */}
                                <div className="mb-6">
                                    <ImageUpload
                                        selectedImage={selectedImage}
                                        imagePreview={imagePreview}
                                        onImageSelect={setSelectedImage}
                                        error={error?.code === 'GENERATION_FAILED' && !error.retryable ? error.message : undefined}
                                        disabled={isGenerating}
                                    />
                                </div>

                                {/* Prompt Input */}
                                <div className="mb-6">
                                    <Input
                                        label="Prompt"
                                        placeholder="Describe the image you want to generate..."
                                        value={prompt}
                                        onChange={(e) => setPrompt(e.target.value)}
                                        required
                                        disabled={isGenerating}
                                        helperText="Be specific about what you want to see in the generated image"
                                    />
                                </div>

                                {/* Style Selection */}
                                <div className="mb-6">
                                    <Select
                                        label="Style"
                                        options={STYLE_OPTIONS}
                                        value={style}
                                        onChange={(e) => setStyle(e.target.value)}
                                        required
                                        disabled={isGenerating}
                                        helperText="Choose the artistic style for your generated image"
                                    />
                                </div>

                                {/* Error Display */}
                                {error && (
                                    <div className="mb-6">
                                        <GenerationError
                                            error={error}
                                            retryCount={retryCount}
                                            maxRetries={MAX_RETRIES}
                                            onRetry={retryGeneration}
                                            onDismiss={clearError}
                                            isGenerating={isGenerating}
                                        />
                                    </div>
                                )}

                                {/* Generation Status */}
                                {isGenerating && (
                                    <div className="mb-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
                                        <div className="flex items-center">
                                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600 mr-3"></div>
                                            <div>
                                                <p className="text-sm font-medium text-blue-800">Generating your image...</p>
                                                <p className="text-xs text-blue-600">This may take a few moments</p>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Abort Status */}
                                {isAborted && (
                                    <div className="mb-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                                        <div className="flex items-center">
                                            <svg className="w-5 h-5 text-yellow-500 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                                            </svg>
                                            <p className="text-sm font-medium text-yellow-800">Generation cancelled</p>
                                        </div>
                                    </div>
                                )}

                                {/* Action Buttons */}
                                <div className="flex space-x-3">
                                    {isGenerating ? (
                                        <Button
                                            variant="danger"
                                            onClick={abortGeneration}
                                        >
                                            Abort Generation
                                        </Button>
                                    ) : (
                                        <Button
                                            variant="primary"
                                            onClick={generateImage}
                                            disabled={!selectedImage || !prompt.trim()}
                                            loading={isGenerating}
                                        >
                                            Generate Image
                                        </Button>
                                    )}
                                </div>
                            </motion.div>
                        </motion.div>

                        {/* Preview Section - Only show when image is selected and not generating */}
                        <AnimatePresence>
                            {selectedImage && !currentGeneration && (
                                <motion.div
                                    className="space-y-6"
                                    variants={itemVariants}
                                    initial="hidden"
                                    animate="visible"
                                    exit="hidden"
                                    transition={{ duration: 0.3 }}
                                >
                                    <motion.div
                                        className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 transition-colors duration-200"
                                        variants={cardVariants}
                                        whileHover={{ scale: 1.02 }}
                                        transition={{ duration: 0.2 }}
                                    >
                                        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Image Preview</h3>
                                        <div className="space-y-4">
                                            <motion.img
                                                src={imagePreview || ''}
                                                alt="Selected image preview"
                                                className="w-full rounded-lg shadow-md"
                                                initial={{ opacity: 0, scale: 0.9 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                transition={{ duration: 0.4, delay: 0.2 }}
                                            />
                                            <motion.div
                                                className="space-y-2"
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ duration: 0.3, delay: 0.3 }}
                                            >
                                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                                    <span className="font-medium">File:</span> {selectedImage.name}
                                                </p>
                                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                                    <span className="font-medium">Size:</span> {(selectedImage.size / 1024 / 1024).toFixed(2)} MB
                                                </p>
                                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                                    <span className="font-medium">Type:</span> {selectedImage.type}
                                                </p>
                                            </motion.div>
                                        </div>
                                    </motion.div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                        {currentGeneration && (
                            <motion.div
                                className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 transition-colors duration-200"
                                variants={cardVariants}
                                whileHover={{ scale: 1.02 }}
                                transition={{ duration: 0.2 }}
                            >
                                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Generated Image</h3>
                                <div className="space-y-4">
                                    <motion.img
                                        src={currentGeneration.imageUrl}
                                        alt={currentGeneration.prompt}
                                        className="w-full rounded-lg shadow-md"
                                        initial={{ opacity: 0, scale: 0.9 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        transition={{ duration: 0.5, ease: "easeOut" }}
                                    />
                                    <motion.div
                                        className="space-y-2"
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ duration: 0.3, delay: 0.2 }}
                                    >
                                        <p className="text-sm text-gray-600 dark:text-gray-400">
                                            <span className="font-medium">Prompt:</span> {currentGeneration.prompt}
                                        </p>
                                        <p className="text-sm text-gray-600 dark:text-gray-400">
                                            <span className="font-medium">Style:</span> {currentGeneration.style}
                                        </p>
                                        <p className="text-sm text-gray-600 dark:text-gray-400">
                                            <span className="font-medium">Generated:</span> {new Date(currentGeneration.createdAt).toLocaleString()}
                                        </p>
                                    </motion.div>
                                </div>
                            </motion.div>
                        )}
                    </motion.div>

                    {/* Recent Generations - Horizontal row below */}
                    <motion.div className="mt-8" variants={itemVariants}>
                        <motion.div
                            className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 transition-colors duration-200"
                            variants={cardVariants}
                            whileHover={{ scale: 1.01 }}
                            transition={{ duration: 0.2 }}
                        >
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-6">Recent Generations</h3>
                            {pastGenerations.length === 0 ? (
                                <motion.div
                                    className="text-center py-8"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ duration: 0.3 }}
                                >
                                    <svg
                                        className="mx-auto h-12 w-12 text-gray-400 dark:text-gray-500"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                                        />
                                    </svg>
                                    <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-gray-100">No generations yet</h3>
                                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                                        Your generated images will appear here
                                    </p>
                                </motion.div>
                            ) : (
                                <motion.div
                                    className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4"
                                    variants={containerVariants}
                                    initial="hidden"
                                    animate="visible"
                                >
                                    {pastGenerations.slice(0, 5).map((generation, index) => (
                                        <motion.div
                                            key={generation.id}
                                            className="group relative bg-gray-50 dark:bg-gray-700 rounded-lg shadow-sm border border-gray-200 dark:border-gray-600 hover:shadow-md transition-all duration-200 cursor-pointer"
                                            onClick={() => restoreGeneration(generation)}
                                            variants={itemVariants}
                                            whileHover={{ scale: 1.05, y: -5 }}
                                            whileTap={{ scale: 0.95 }}
                                            transition={{ duration: 0.2 }}
                                        >
                                            <div className="aspect-w-16 aspect-h-12 bg-gray-100 dark:bg-gray-600 rounded-t-lg overflow-hidden">
                                                <img
                                                    src={generation.thumbnailUrl || generation.imageUrl}
                                                    alt={generation.prompt}
                                                    className="w-full h-32 object-cover group-hover:scale-105 transition-transform duration-200"
                                                />
                                            </div>
                                            <div className="p-3">
                                                <p className="text-xs text-gray-900 dark:text-gray-100 font-medium line-clamp-2">
                                                    {generation.prompt}
                                                </p>
                                                <div className="mt-2 flex items-center justify-between">
                                                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-primary-100 dark:bg-primary-900 text-primary-800 dark:text-primary-200">
                                                        {generation.style}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 dark:group-hover:bg-opacity-20 transition-all duration-200 rounded-lg flex items-center justify-center">
                                                <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                                                    <div className="bg-white dark:bg-gray-800 rounded-full p-2 shadow-lg">
                                                        <svg
                                                            className="w-4 h-4 text-gray-600 dark:text-gray-300"
                                                            fill="none"
                                                            viewBox="0 0 24 24"
                                                            stroke="currentColor"
                                                        >
                                                            <path
                                                                strokeLinecap="round"
                                                                strokeLinejoin="round"
                                                                strokeWidth={2}
                                                                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                                                            />
                                                        </svg>
                                                    </div>
                                                </div>
                                            </div>
                                        </motion.div>
                                    ))}
                                </motion.div>
                            )}
                        </motion.div>
                    </motion.div>
                </div>
            </motion.div>
        </div>
    );
};

export default Dashboard;