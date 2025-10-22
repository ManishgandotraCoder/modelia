export interface ValidationRules {
    [key: string]: {
        required?: boolean;
        minLength?: number;
        maxLength?: number;
        pattern?: RegExp;
        custom?: (value: any) => string | null;
    };
}

export interface ValidationErrors {
    [key: string]: string;
}

export const validateForm = (data: Record<string, any>, rules: ValidationRules): ValidationErrors => {
    const errors: ValidationErrors = {};

    for (const [field, rule] of Object.entries(rules)) {
        const value = data[field];

        if (rule.required && (!value || value.toString().trim() === '')) {
            errors[field] = `${field} is required`;
            continue;
        }

        if (value && rule.minLength && value.length < rule.minLength) {
            errors[field] = `${field} must be at least ${rule.minLength} characters`;
            continue;
        }

        if (value && rule.maxLength && value.length > rule.maxLength) {
            errors[field] = `${field} must be no more than ${rule.maxLength} characters`;
            continue;
        }

        if (value && rule.pattern && !rule.pattern.test(value)) {
            errors[field] = `${field} format is invalid`;
            continue;
        }

        if (value && rule.custom) {
            const customError = rule.custom(value);
            if (customError) {
                errors[field] = customError;
            }
        }
    }

    return errors;
};

export const authValidationRules: ValidationRules = {
    email: {
        required: true,
        pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    },
    password: {
        required: true,
        minLength: 6
    }
};