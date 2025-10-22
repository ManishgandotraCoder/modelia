import React from 'react';

interface SelectOption {
    value: string | number;
    label: string;
    disabled?: boolean;
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
    label?: string;
    error?: string;
    helperText?: string;
    required?: boolean;
    options: SelectOption[];
    placeholder?: string;
    variant?: 'default' | 'error' | 'success';
}

const Select: React.FC<SelectProps> = ({
    label,
    error,
    helperText,
    required = false,
    options,
    placeholder,
    variant = 'default',
    className = '',
    id,
    ...props
}) => {
    const getVariantClasses = () => {
        switch (variant) {
            case 'error':
                return 'border-red-300 focus:border-red-500 focus:ring-red-500';
            case 'success':
                return 'border-green-300 focus:border-green-500 focus:ring-green-500';
            default:
                return 'border-gray-300 focus:border-primary-500 focus:ring-primary-500';
        }
    };

    const selectClasses = `
    input-field
    ${getVariantClasses()}
    ${error ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : ''}
    ${className}
  `.trim();

    // Generate a unique ID if none provided
    const selectId = id || `select-${Math.random().toString(36).substr(2, 9)}`;

    return (
        <div className="w-full">
            {label && (
                <label htmlFor={selectId} className="block text-sm font-medium text-gray-700 mb-1">
                    {label}
                    {required && <span className="text-red-500 ml-1">*</span>}
                </label>
            )}
            <select
                id={selectId}
                className={selectClasses}
                {...props}
            >
                {placeholder && (
                    <option value="" disabled>
                        {placeholder}
                    </option>
                )}
                {options.map((option) => (
                    <option
                        key={option.value}
                        value={option.value}
                        disabled={option.disabled}
                    >
                        {option.label}
                    </option>
                ))}
            </select>
            {error && (
                <p className="mt-1 text-sm text-red-600">{error}</p>
            )}
            {helperText && !error && (
                <p className="mt-1 text-sm text-gray-500">{helperText}</p>
            )}
        </div>
    );
};

export default Select;
