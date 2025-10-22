import { useState, useCallback, useRef } from 'react';

interface RetryOptions {
    maxRetries?: number;
    baseDelay?: number;
    maxDelay?: number;
    backoffFactor?: number;
}

interface RetryState {
    retryCount: number;
    isRetrying: boolean;
    lastError: Error | null;
}

export const useRetry = (
    asyncFn: () => Promise<any>,
    options: RetryOptions = {}
) => {
    const {
        maxRetries = 3,
        baseDelay = 1000,
        maxDelay = 10000,
        backoffFactor = 2
    } = options;

    const [retryState, setRetryState] = useState<RetryState>({
        retryCount: 0,
        isRetrying: false,
        lastError: null
    });

    const timeoutRef = useRef<NodeJS.Timeout | null>(null);

    const calculateDelay = useCallback((attempt: number): number => {
        const delay = baseDelay * Math.pow(backoffFactor, attempt);
        return Math.min(delay, maxDelay);
    }, [baseDelay, backoffFactor, maxDelay]);

    const executeWithRetry = useCallback(async (): Promise<any> => {
        let attempt = 0;

        while (attempt <= maxRetries) {
            try {
                setRetryState(prev => ({
                    ...prev,
                    isRetrying: attempt > 0,
                    retryCount: attempt
                }));

                const result = await asyncFn();

                // Success - reset retry state
                setRetryState({
                    retryCount: 0,
                    isRetrying: false,
                    lastError: null
                });

                return result;
            } catch (error) {
                const err = error as Error;

                if (attempt === maxRetries) {
                    // Max retries reached
                    setRetryState(prev => ({
                        ...prev,
                        isRetrying: false,
                        lastError: err
                    }));
                    throw err;
                }

                // Wait before retrying
                const delay = calculateDelay(attempt);
                await new Promise(resolve => {
                    timeoutRef.current = setTimeout(resolve, delay);
                });

                attempt++;
            }
        }
    }, [asyncFn, maxRetries, calculateDelay]);

    const reset = useCallback(() => {
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }
        setRetryState({
            retryCount: 0,
            isRetrying: false,
            lastError: null
        });
    }, []);

    return {
        ...retryState,
        executeWithRetry,
        reset
    };
};

export default useRetry;
