import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
	// Suppress unused parameter warning
	void _next;
	const message = err instanceof Error ? err.message : 'Internal Server Error';
	const status = message === 'Invalid credentials' || message === 'Email already in use' ? 400 : 500;
	if (status >= 500) {
		logger.error('Unhandled error', err instanceof Error ? { message: err.message, stack: err.stack } : { err });
	} else {
		logger.warn('Handled error', { message });
	}
	res.status(status).json({ success: false, message });
}
