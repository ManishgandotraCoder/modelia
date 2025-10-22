import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
    helperText?: string;
    required?: boolean;
    variant?: 'default' | 'error' | 'success';
    icon?: React.ReactNode;
    iconPosition?: 'left' | 'right';
    ariaLabel?: string;
    ariaDescribedBy?: string;
}

const Input: React.FC<InputProps> = ({
    label,
    error,
    helperText,
    required = false,
    variant = 'default',
    icon,
    iconPosition = 'left',
    className = '',
    ariaLabel,
    ariaDescribedBy,
    id,
    ...props
}) => {
    const getVariantClasses = () => {
        switch (variant) {
            case 'error':
                return 'border-red-300 focus:border-red-500 focus:ring-red-500 bg-red-50';
            case 'success':
                return 'border-green-300 focus:border-green-500 focus:ring-green-500 bg-green-50';
            default:
                return 'border-gray-300 focus:border-primary-500 focus:ring-primary-500 bg-white';
        }
    };

    const inputId = id || `input-${Math.random().toString(36).substr(2, 9)}`;
    const errorId = error ? `${inputId}-error` : undefined;
    const helperId = helperText ? `${inputId}-helper` : undefined;
    const describedBy = [errorId, helperId, ariaDescribedBy].filter(Boolean).join(' ');

    const inputClasses = `
        block w-full rounded-xl border-2 px-4 py-3 text-sm
        placeholder-gray-400 transition-all duration-200
        focus:outline-none focus:ring-2 focus:ring-offset-0
        disabled:bg-gray-100 disabled:cursor-not-allowed
        ${getVariantClasses()}
        ${error ? 'border-red-300 focus:border-red-500 focus:ring-red-500 bg-red-50' : ''}
        ${icon ? (iconPosition === 'left' ? 'pl-10' : 'pr-10') : ''}
        ${className}
    `.trim();

    return (
        <div className="w-full space-y-1">
            {label && (
                <label htmlFor={inputId} className="block text-sm font-semibold text-gray-700">
                    {label}
                    {required && <span className="text-red-500 ml-1" aria-label="required">*</span>}
                </label>
            )}
            <div className="relative">
                {icon && iconPosition === 'left' && (
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <div className="text-gray-400">{icon}</div>
                    </div>
                )}
                <input
                    id={inputId}
                    className={inputClasses}
                    aria-label={ariaLabel}
                    aria-describedby={describedBy || undefined}
                    aria-invalid={!!error}
                    aria-required={required}
                    {...props}
                />
                {icon && iconPosition === 'right' && (
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                        <div className="text-gray-400">{icon}</div>
                    </div>
                )}
            </div>
            {error && (
                <div id={errorId} className="flex items-center space-x-1" role="alert" aria-live="polite">
                    <svg className="w-4 h-4 text-red-500" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    <p className="text-sm text-red-600">{error}</p>
                </div>
            )}
            {helperText && !error && (
                <p id={helperId} className="text-sm text-gray-500">{helperText}</p>
            )}
        </div>
    );
};

export default Input;