import './config/env'; // Load environment variables first
import { start } from './app';
import { logger } from './utils/logger';

process.on('uncaughtException', (err) => {
	logger.error('Uncaught exception', { message: err.message, stack: err.stack });
	process.exit(1);
});

process.on('unhandledRejection', (reason) => {
	logger.error('Unhandled rejection', { reason });
	process.exit(1);
});

start()
	.then(() => {
		logger.info('Server started');
	})
	.catch((err) => {
		logger.error('Failed to start server', { message: err.message, stack: err.stack });
		process.exit(1);
	});
