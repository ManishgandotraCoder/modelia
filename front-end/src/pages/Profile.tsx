import React, { Suspense } from 'react';
import { useAppSelector } from '../store/hooks';

// Lazy load Navbar component
const Navbar = React.lazy(() => import('../components/Navbar'));

// Loading fallback for Navbar
const NavbarFallback: React.FC = () => (
    <div className="animate-pulse bg-gray-200 dark:bg-gray-700 h-16 w-full"></div>
);

const Profile: React.FC = () => {
    const { user, loading } = useAppSelector((state) => state.auth);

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
        <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-primary-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 transition-colors duration-200">
            <Suspense fallback={<NavbarFallback />}>
                <Navbar />
            </Suspense>

            <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
                {/* Profile Header */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700 overflow-hidden transition-colors duration-200">
                    <div className="bg-gradient-to-r from-primary-600 to-primary-700 px-6 py-8">
                        <div className="flex items-center space-x-4">
                            <div className="h-20 w-20 bg-white dark:bg-gray-100 rounded-full flex items-center justify-center shadow-lg">
                                <svg className="h-10 w-10 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                </svg>
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold text-white">{user?.name || 'User'}</h1>
                                <p className="text-primary-100 text-lg">{user?.email || 'user@example.com'}</p>
                            </div>
                        </div>
                    </div>

                    {/* Profile Information */}
                    <div className="px-6 py-8">
                        <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-6">Profile Information</h2>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-4">
                                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 transition-colors duration-200">
                                    <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Full Name</dt>
                                    <dd className="text-lg text-gray-900 dark:text-gray-100 font-medium">{user?.name || 'Not provided'}</dd>
                                </div>

                                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 transition-colors duration-200">
                                    <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Email Address</dt>
                                    <dd className="text-lg text-gray-900 dark:text-gray-100 font-medium">{user?.email || 'Not provided'}</dd>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 transition-colors duration-200">
                                    <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Account ID</dt>
                                    <dd className="text-lg text-gray-900 dark:text-gray-100 font-mono text-sm">{user?.id || 'Not available'}</dd>
                                </div>

                                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 transition-colors duration-200">
                                    <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Member Since</dt>
                                    <dd className="text-lg text-gray-900 dark:text-gray-100 font-medium">
                                        {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', {
                                            year: 'numeric',
                                            month: 'long',
                                            day: 'numeric'
                                        }) : 'Not available'}
                                    </dd>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;
