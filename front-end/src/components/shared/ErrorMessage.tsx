import React from 'react';

interface ErrorMessageProps {
    message: string;
    type?: 'error' | 'warning' | 'info';
    className?: string;
    role?: 'alert' | 'alertdialog' | 'status';
    ariaLive?: 'polite' | 'assertive' | 'off';
}

const ErrorMessage: React.FC<ErrorMessageProps> = ({
    message,
    type = 'error',
    className = '',
    role = 'alert',
    ariaLive = 'polite',
}) => {
    const getTypeClasses = () => {
        switch (type) {
            case 'error':
                return 'text-red-600 bg-red-50 border-red-200';
            case 'warning':
                return 'text-yellow-600 bg-yellow-50 border-yellow-200';
            case 'info':
                return 'text-blue-600 bg-blue-50 border-blue-200';
            default:
                return 'text-red-600 bg-red-50 border-red-200';
        }
    };

    const getIcon = () => {
        switch (type) {
            case 'error':
                return (
                    <svg className="w-4 h-4 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                );
            case 'warning':
                return (
                    <svg className="w-4 h-4 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                );
            case 'info':
                return (
                    <svg className="w-4 h-4 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                    </svg>
                );
            default:
                return null;
        }
    };

    if (!message) return null;

    return (
        <div
            className={`flex items-center space-x-2 p-3 rounded-lg border ${getTypeClasses()} ${className}`}
            role={role}
            aria-live={ariaLive}
            aria-atomic="true"
        >
            <div className="flex-shrink-0" aria-hidden="true">
                {getIcon()}
            </div>
            <p className="text-sm font-medium">{message}</p>
        </div>
    );
};

export default ErrorMessage;
