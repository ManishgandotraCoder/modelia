import React, { useState, useEffect, Suspense } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import type { RootState, AppDispatch } from '../../store';
import { login, clearError } from '../../store/slices/authSlice';
import { validateForm } from '../../utils/validation';
import type { ValidationErrors } from '../../utils/validation';
import { authValidationRules } from '../../utils/validation';
import DarkModeToggle from '../../components/DarkModeToggle';

// Lazy load shared components
const Input = React.lazy(() => import('../../components/shared/Input'));
const Button = React.lazy(() => import('../../components/shared/Button'));
const Snackbar = React.lazy(() => import('../../components/shared/Snackbar'));

// Loading fallback for shared components
const ComponentFallback: React.FC = () => (
    <div className="animate-pulse bg-gray-200 dark:bg-gray-700 rounded h-10 w-full"></div>
);

const Login: React.FC = () => {
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();
    const { loading, error, isAuthenticated } = useSelector((state: RootState) => state.auth);

    const [formData, setFormData] = useState({
        email: '',
        password: '',
    });

    const [errors, setErrors] = useState<ValidationErrors>({});
    const [showSnackbar, setShowSnackbar] = useState(false);
    const [snackbarMessage, setSnackbarMessage] = useState('');
    const [snackbarType, setSnackbarType] = useState<'success' | 'error' | 'warning' | 'info'>('info');

    // Redirect if already authenticated
    useEffect(() => {
        console.log('isAuthenticated changed:', isAuthenticated);
        if (isAuthenticated) {
            console.log('User is authenticated, redirecting to dashboard');
            navigate('/dashboard');
        }
    }, [isAuthenticated, navigate]);

    // Show error snackbar when error occurs
    useEffect(() => {
        if (error) {
            setSnackbarMessage(error);
            setSnackbarType('error');
            setShowSnackbar(true);
            dispatch(clearError());
        }
    }, [error, dispatch]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value,
        }));

        // Clear error for this field when user starts typing
        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: '',
            }));
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Validate form
        const validationErrors = validateForm(formData, authValidationRules);
        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }

        try {
            console.log('Starting login process...');
            const result = await dispatch(login(formData)).unwrap();
            console.log('Login successful, result:', result);

            // Show success message
            setSnackbarMessage(`Welcome back, ${result.user.name || result.user.email}! Redirecting...`);
            setSnackbarType('success');
            setShowSnackbar(true);

            // Redirect after a short delay to show the success message
            setTimeout(() => {
                console.log('Redirecting to dashboard...');
                navigate('/dashboard');
            }, 1500);
        } catch (err) {
            console.log('Login error:', err);
            // Error is handled by the useEffect above
        }
    };

    const closeSnackbar = () => {
        setShowSnackbar(false);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-primary-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 transition-colors duration-200">
            {/* Theme Toggle - Top Right */}
            <div className="absolute top-4 right-4 z-10">
                <DarkModeToggle />
            </div>

            <div className="max-w-md w-full space-y-8" role="main" aria-labelledby="login-heading">
                {/* Header */}
                <div className="text-center">
                    <div className="mx-auto h-16 w-16 bg-gradient-to-r from-primary-600 to-primary-700 rounded-full flex items-center justify-center shadow-lg">
                        <svg className="h-8 w-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                    </div>
                    <h2 id="login-heading" className="mt-6 text-3xl font-bold text-gray-900 dark:text-gray-100">
                        Welcome back
                    </h2>
                    <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                        Sign in to your account to continue
                    </p>
                </div>

                {/* Form */}
                <div className="bg-white dark:bg-gray-800 py-8 px-6 shadow-2xl rounded-2xl border border-gray-100 dark:border-gray-700 transition-colors duration-200">
                    <form className="space-y-6" onSubmit={handleSubmit} noValidate aria-label="Login form">
                        <div className="space-y-4">
                            <Suspense fallback={<ComponentFallback />}>
                                <Input
                                    id="email"
                                    name="email"
                                    type="email"
                                    autoComplete="email"
                                    required
                                    label="Email Address"
                                    placeholder="Enter your email"
                                    value={formData.email}
                                    onChange={handleInputChange}
                                    error={errors.email}
                                    ariaDescribedBy={errors.email ? "email-error" : undefined}
                                    icon={
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
                                        </svg>
                                    }
                                />
                            </Suspense>

                            <Suspense fallback={<ComponentFallback />}>
                                <Input
                                    id="password"
                                    name="password"
                                    type="password"
                                    autoComplete="current-password"
                                    required
                                    label="Password"
                                    placeholder="Enter your password"
                                    value={formData.password}
                                    onChange={handleInputChange}
                                    error={errors.password}
                                    ariaDescribedBy={errors.password ? "password-error" : undefined}
                                    icon={
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                        </svg>
                                    }
                                />
                            </Suspense>
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="flex items-center">
                                <input
                                    id="remember-me"
                                    name="remember-me"
                                    type="checkbox"
                                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 dark:border-gray-600 rounded dark:bg-gray-700"
                                    aria-describedby="remember-me-help"
                                />
                                <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-700 dark:text-gray-300">
                                    Remember me
                                </label>
                            </div>

                            <div className="text-sm">
                                <a href="#" className="font-medium text-primary-600 dark:text-primary-400 hover:text-primary-500 dark:hover:text-primary-300 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800 rounded transition-colors">
                                    Forgot your password?
                                </a>
                            </div>
                        </div>

                        <Suspense fallback={<ComponentFallback />}>
                            <Button
                                type="submit"
                                fullWidth
                                size="lg"
                                loading={loading}
                                disabled={loading}
                                ariaLabel={loading ? 'Signing in, please wait' : 'Sign in to your account'}
                            >
                                {loading ? 'Signing in...' : 'Sign in'}
                            </Button>
                        </Suspense>

                        <div className="text-center">
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                                Don't have an account?{' '}
                                <Link
                                    to="/register"
                                    className="font-semibold text-primary-600 dark:text-primary-400 hover:text-primary-500 dark:hover:text-primary-300 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800 rounded transition-colors"
                                >
                                    Sign up for free
                                </Link>
                            </p>
                        </div>
                    </form>
                </div>

                {/* Footer */}
                <footer className="text-center">
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                        By signing in, you agree to our{' '}
                        <a href="#" className="text-primary-600 dark:text-primary-400 hover:text-primary-500 dark:hover:text-primary-300 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800 rounded transition-colors">Terms of Service</a>
                        {' '}and{' '}
                        <a href="#" className="text-primary-600 dark:text-primary-400 hover:text-primary-500 dark:hover:text-primary-300 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800 rounded transition-colors">Privacy Policy</a>
                    </p>
                </footer>
            </div>

            {/* Snackbar */}
            {showSnackbar && (
                <Suspense fallback={<ComponentFallback />}>
                    <Snackbar
                        message={snackbarMessage}
                        type={snackbarType}
                        open={showSnackbar}
                        onClose={closeSnackbar}
                    />
                </Suspense>
            )}
        </div>
    );
};

export default Login;