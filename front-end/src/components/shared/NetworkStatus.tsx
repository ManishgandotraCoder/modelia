import React, { useState, useEffect } from 'react';

interface NetworkStatusProps {
    className?: string;
}

const NetworkStatus: React.FC<NetworkStatusProps> = ({ className = '' }) => {
    const [isOnline, setIsOnline] = useState(navigator.onLine);
    const [showStatus, setShowStatus] = useState(false);

    useEffect(() => {
        const handleOnline = () => {
            setIsOnline(true);
            setShowStatus(true);
            setTimeout(() => setShowStatus(false), 3000);
        };

        const handleOffline = () => {
            setIsOnline(false);
            setShowStatus(true);
        };

        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);

        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, []);

    if (!showStatus) return null;

    return (
        <div
            className={`fixed top-4 right-4 z-50 px-4 py-2 rounded-lg shadow-lg transition-all duration-300 ${isOnline
                    ? 'bg-green-100 text-green-800 border border-green-200'
                    : 'bg-red-100 text-red-800 border border-red-200'
                } ${className}`}
            role="alert"
            aria-live="assertive"
            aria-atomic="true"
        >
            <div className="flex items-center space-x-2">
                <div
                    className={`w-2 h-2 rounded-full ${isOnline ? 'bg-green-500' : 'bg-red-500'
                        }`}
                    aria-hidden="true"
                />
                <span className="text-sm font-medium">
                    {isOnline ? 'Connection restored' : 'No internet connection'}
                </span>
            </div>
        </div>
    );
};

export default NetworkStatus;
