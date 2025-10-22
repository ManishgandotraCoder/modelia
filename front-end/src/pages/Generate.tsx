import React from 'react';
import { useImageGeneration } from '../hooks/useGenerate';
import ImageUpload from '../components/Upload';
import { STYLE_OPTIONS } from '../hooks/useGenerate';

const Generate: React.FC = () => {
    const {
        isGenerating,
        isAborted,
        error,
        retryCount,
        currentGeneration,
        pastGenerations,
        pagination,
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
        loadNextPage,
        loadPreviousPage,
        restoreGeneration,
        clearError
    } = useImageGeneration();

    const handleFileSelect = (file: File | null) => {
        setSelectedImage(file);
    };

    const handlePromptChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setPrompt(e.target.value);
    };

    const handleStyleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setStyle(e.target.value);
    };

    const handleGenerate = () => {
        generateImage();
    };

    const handleAbort = () => {
        abortGeneration();
    };

    const handleRetry = () => {
        retryGeneration();
    };

    const handleRestoreGeneration = (generation: any) => {
        restoreGeneration(generation);
    };

    const canGenerate = selectedImage && prompt.trim() && !isGenerating;

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-4xl mx-auto px-4">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">Generate Image</h1>
                    <p className="text-gray-600">Upload an image to get started</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Left Column - Upload and Controls */}
                    <div className="space-y-6">
                        <div className="bg-white rounded-lg shadow-md p-6">
                            <h2 className="text-xl font-semibold mb-4">Create New Image</h2>

                            <div className="space-y-4">
                                <ImageUpload
                                    onFileSelect={handleFileSelect}
                                    selectedImage={selectedImage}
                                    imagePreview={imagePreview}
                                    disabled={isGenerating}
                                    error={error?.retryable ? null : error?.message}
                                />

                                <div>
                                    <label htmlFor="prompt" className="block text-sm font-medium text-gray-700 mb-2">
                                        Prompt
                                    </label>
                                    <input
                                        id="prompt"
                                        type="text"
                                        placeholder="Describe what you want to generate..."
                                        value={prompt}
                                        onChange={handlePromptChange}
                                        disabled={isGenerating}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
                                    />
                                </div>

                                <div>
                                    <label htmlFor="style" className="block text-sm font-medium text-gray-700 mb-2">
                                        Style
                                    </label>
                                    <select
                                        id="style"
                                        value={style}
                                        onChange={handleStyleChange}
                                        disabled={isGenerating}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
                                    >
                                        {STYLE_OPTIONS.map(option => (
                                            <option key={option.value} value={option.value}>
                                                {option.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="flex gap-3">
                                    {isGenerating ? (
                                        <>
                                            <button
                                                onClick={handleAbort}
                                                className="flex-1 bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                                            >
                                                Abort Generation
                                            </button>
                                        </>
                                    ) : (
                                        <button
                                            onClick={handleGenerate}
                                            disabled={!canGenerate}
                                            className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:bg-gray-400 disabled:cursor-not-allowed"
                                        >
                                            Generate Image
                                        </button>
                                    )}
                                </div>

                                {isGenerating && (
                                    <div className="text-center">
                                        <p className="text-blue-600 font-medium">Generating...</p>
                                    </div>
                                )}

                                {isAborted && (
                                    <div className="text-center">
                                        <p className="text-gray-600">Generation cancelled</p>
                                    </div>
                                )}

                                {error && (
                                    <div className="bg-red-50 border border-red-200 rounded-md p-4">
                                        <p className="text-red-800">{error.message}</p>
                                        {error.retryable && (
                                            <div className="mt-3 flex gap-2">
                                                <button
                                                    onClick={handleRetry}
                                                    className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700"
                                                >
                                                    Retry ({retryCount}/3)
                                                </button>
                                                <button
                                                    onClick={clearError}
                                                    className="bg-gray-600 text-white px-3 py-1 rounded text-sm hover:bg-gray-700"
                                                >
                                                    Dismiss
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Right Column - Generated Image and History */}
                    <div className="space-y-6">
                        {currentGeneration && (
                            <div className="bg-white rounded-lg shadow-md p-6">
                                <h3 className="text-xl font-semibold mb-4">Generated Image</h3>
                                <div className="space-y-4">
                                    <img
                                        src={currentGeneration.imageUrl}
                                        alt="Generated image"
                                        className="w-full h-64 object-cover rounded-md"
                                    />
                                    <div>
                                        <p className="font-medium text-gray-900">{currentGeneration.prompt}</p>
                                        <p className="text-sm text-gray-600 capitalize">{currentGeneration.style}</p>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="bg-white rounded-lg shadow-md p-6">
                            <h3 className="text-xl font-semibold mb-4">Past Generations</h3>
                            {pastGenerations.length > 0 ? (
                                <div className="space-y-3">
                                    {pastGenerations.map((generation) => (
                                        <div
                                            key={generation.id}
                                            onClick={() => handleRestoreGeneration(generation)}
                                            className="flex items-center space-x-3 p-3 border border-gray-200 rounded-md hover:bg-gray-50 cursor-pointer"
                                        >
                                            <img
                                                src={generation.thumbnailUrl || generation.imageUrl}
                                                alt={`Thumbnail for ${generation.prompt}`}
                                                className="w-16 h-16 object-cover rounded"
                                            />
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-medium text-gray-900 truncate">
                                                    {generation.prompt}
                                                </p>
                                                <p className="text-xs text-gray-500 capitalize">
                                                    {generation.style}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-8">
                                    <p className="text-gray-500">No generations yet</p>
                                    <p className="text-sm text-gray-400">Your generated images will appear here</p>
                                </div>
                            )}

                            {pagination && (pagination.hasNext || pagination.hasPrevious) && (
                                <div className="flex justify-between mt-4">
                                    <button
                                        onClick={loadPreviousPage}
                                        disabled={!pagination.hasPrevious}
                                        className="px-3 py-1 text-sm bg-gray-200 text-gray-700 rounded hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        Previous
                                    </button>
                                    <button
                                        onClick={loadNextPage}
                                        disabled={!pagination.hasNext}
                                        className="px-3 py-1 text-sm bg-gray-200 text-gray-700 rounded hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        Next
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Generate;
