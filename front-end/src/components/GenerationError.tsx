import React from 'react';
import { Button } from './shared';
import type { GenerationError as GenerationErrorType } from '../types/api';

interface GenerationErrorProps {
    error: GenerationErrorType;
    retryCount: number;
    maxRetries: number;
    onRetry: () => void;
    onDismiss: () => void;
    isGenerating?: boolean;
}

const GenerationError: React.FC<GenerationErrorProps> = ({
    error,
    retryCount,
    maxRetries,
    onRetry,
    onDismiss,
    isGenerating = false
}) => {
    const getErrorIcon = () => {
        switch (error.code) {
            case 'MODEL_OVERLOADED':
                return (
                    <svg className="w-6 h-6 text-yellow-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                    </svg>
                );
            case 'GENERATION_FAILED':
                return (
                    <svg className="w-6 h-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                );
            case 'NETWORK_ERROR':
                return (
                    <svg className="w-6 h-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192L5.636 18.364M12 2.25a9.75 9.75 0 100 19.5 9.75 9.75 0 000-19.5z" />
                    </svg>
                );
            default:
                return (
                    <svg className="w-6 h-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                );
        }
    };

    const getErrorTitle = () => {
        switch (error.code) {
            case 'MODEL_OVERLOADED':
                return 'Model Overloaded';
            case 'GENERATION_FAILED':
                return 'Generation Failed';
            case 'NETWORK_ERROR':
                return 'Network Error';
            default:
                return 'Error';
        }
    };

    const canRetry = error.retryable && retryCount < maxRetries && !isGenerating;

    return (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-start">
                <div className="flex-shrink-0">
                    {getErrorIcon()}
                </div>
                <div className="ml-3 flex-1">
                    <h3 className="text-sm font-medium text-red-800">
                        {getErrorTitle()}
                    </h3>
                    <div className="mt-2 text-sm text-red-700">
                        <p>{error.message}</p>
                        {retryCount > 0 && (
                            <p className="mt-1">
                                Retry attempt {retryCount} of {maxRetries}
                            </p>
                        )}
                    </div>
                    <div className="mt-4 flex space-x-3">
                        {canRetry && (
                            <Button
                                variant="danger"
                                size="sm"
                                onClick={onRetry}
                                loading={isGenerating}
                            >
                                {isGenerating ? 'Retrying...' : 'Retry'}
                            </Button>
                        )}
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={onDismiss}
                        >
                            Dismiss
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default GenerationError;
