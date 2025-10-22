import React from 'react';
import type { PastGeneration, PaginationInfo } from '../types/api';
import { Button } from './shared';

interface PastGenerationsProps {
    generations: PastGeneration[];
    pagination: PaginationInfo | null;
    onRestoreGeneration: (generation: PastGeneration) => void;
    onNextPage: () => void;
    onPreviousPage: () => void;
    loading?: boolean;
}

const PastGenerations: React.FC<PastGenerationsProps> = ({
    generations,
    pagination,
    onRestoreGeneration,
    onNextPage,
    onPreviousPage,
    loading = false
}) => {
    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    if (loading) {
        return (
            <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900">Recent Generations</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[...Array(3)].map((_, index) => (
                        <div key={index} className="animate-pulse">
                            <div className="bg-gray-200 rounded-lg h-32 w-full"></div>
                            <div className="mt-2 space-y-2">
                                <div className="bg-gray-200 h-4 w-3/4 rounded"></div>
                                <div className="bg-gray-200 h-3 w-1/2 rounded"></div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    if (generations.length === 0) {
        return (
            <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900">Recent Generations</h3>
                <div className="text-center py-8">
                    <svg
                        className="mx-auto h-12 w-12 text-gray-400"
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
                    <h3 className="mt-2 text-sm font-medium text-gray-900">No generations yet</h3>
                    <p className="mt-1 text-sm text-gray-500">
                        Your generated images will appear here
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Recent Generations</h3>
                {pagination && (
                    <div className="text-sm text-gray-500">
                        Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
                    </div>
                )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {generations.map((generation) => (
                    <div
                        key={generation.id}
                        className="group relative bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow cursor-pointer"
                        onClick={() => onRestoreGeneration(generation)}
                    >
                        <div className="aspect-w-16 aspect-h-12 bg-gray-100 rounded-t-lg overflow-hidden">
                            <img
                                src={generation.thumbnailUrl || generation.imageUrl}
                                alt={generation.prompt}
                                className="w-full h-32 object-cover group-hover:scale-105 transition-transform duration-200"
                            />
                        </div>
                        <div className="p-3">
                            <p className="text-sm text-gray-900 font-medium line-clamp-2">
                                {generation.prompt}
                            </p>
                            <div className="mt-2 flex items-center justify-between">
                                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-primary-100 text-primary-800">
                                    {generation.style}
                                </span>
                                <span className="text-xs text-gray-500">
                                    {formatDate(generation.createdAt)}
                                </span>
                            </div>
                        </div>
                        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 transition-all duration-200 rounded-lg flex items-center justify-center">
                            <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                                <div className="bg-white rounded-full p-2 shadow-lg">
                                    <svg
                                        className="w-5 h-5 text-gray-600"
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
                    </div>
                ))}
            </div>

            {/* Pagination Controls */}
            {pagination && (pagination.hasNext || pagination.hasPrevious) && (
                <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                    <Button
                        variant="secondary"
                        onClick={onPreviousPage}
                        disabled={!pagination.hasPrevious}
                        className="flex items-center space-x-2"
                    >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                        <span>Previous</span>
                    </Button>

                    <div className="flex items-center space-x-2">
                        <span className="text-sm text-gray-500">
                            Page {pagination.page} of {pagination.totalPages}
                        </span>
                    </div>

                    <Button
                        variant="secondary"
                        onClick={onNextPage}
                        disabled={!pagination.hasNext}
                        className="flex items-center space-x-2"
                    >
                        <span>Next</span>
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                    </Button>
                </div>
            )}
        </div>
    );
};

export default PastGenerations;
