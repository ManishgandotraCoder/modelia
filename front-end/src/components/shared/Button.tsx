import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'danger' | 'outline' | 'ghost' | 'success';
    size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
    loading?: boolean;
    fullWidth?: boolean;
    children: React.ReactNode;
    ariaLabel?: string;
    ariaDescribedBy?: string;
}

const Button: React.FC<ButtonProps> = ({
    variant = 'primary',
    size = 'md',
    loading = false,
    disabled,
    fullWidth = false,
    className = '',
    children,
    ariaLabel,
    ariaDescribedBy,
    ...props
}) => {
    const getVariantClasses = () => {
        switch (variant) {
            case 'primary':
                return 'bg-gradient-to-r from-primary-600 to-primary-700 hover:from-primary-700 hover:to-primary-800 text-white shadow-lg hover:shadow-xl focus:ring-primary-500';
            case 'secondary':
                return 'bg-white hover:bg-gray-50 text-gray-900 border border-gray-300 shadow-sm hover:shadow-md focus:ring-gray-500';
            case 'danger':
                return 'bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white shadow-lg hover:shadow-xl focus:ring-red-500';
            case 'success':
                return 'bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white shadow-lg hover:shadow-xl focus:ring-green-500';
            case 'outline':
                return 'border-2 border-primary-600 text-primary-600 hover:bg-primary-600 hover:text-white focus:ring-primary-500';
            case 'ghost':
                return 'text-gray-700 hover:bg-gray-100 hover:text-gray-900 focus:ring-gray-500';
            default:
                return 'bg-gradient-to-r from-primary-600 to-primary-700 hover:from-primary-700 hover:to-primary-800 text-white shadow-lg hover:shadow-xl focus:ring-primary-500';
        }
    };

    const getSizeClasses = () => {
        switch (size) {
            case 'xs':
                return 'px-2.5 py-1.5 text-xs font-medium';
            case 'sm':
                return 'px-3 py-2 text-sm font-medium';
            case 'md':
                return 'px-4 py-2.5 text-sm font-medium';
            case 'lg':
                return 'px-6 py-3 text-base font-medium';
            case 'xl':
                return 'px-8 py-4 text-lg font-medium';
            default:
                return 'px-4 py-2.5 text-sm font-medium';
        }
    };

    const isDisabled = disabled || loading;

    return (
        <button
            className={`
                inline-flex items-center justify-center
                rounded-xl font-medium
                transition-all duration-300 ease-in-out
                focus:outline-none focus:ring-2 focus:ring-offset-2
                disabled:opacity-50 disabled:cursor-not-allowed
                transform hover:scale-105 active:scale-95
                ${getVariantClasses()}
                ${getSizeClasses()}
                ${fullWidth ? 'w-full' : ''}
                ${className}
            `}
            disabled={isDisabled}
            aria-label={ariaLabel}
            aria-describedby={ariaDescribedBy}
            aria-disabled={isDisabled}
            {...props}
        >
            {loading ? (
                <>
                    <svg
                        className="animate-spin -ml-1 mr-2 h-4 w-4"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                    >
                        <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                        />
                        <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        />
                    </svg>
                    <span className="sr-only">Loading...</span>
                </>
            ) : (
                children
            )}
        </button>
    );
};

export default Button;