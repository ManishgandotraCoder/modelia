import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import { authRouter } from './routes/auth.router';
import { imageGenerationRouter } from './routes/generations.router';
import { errorHandler } from './middleware/error';
import passport from './middleware/passport';
import { logger } from './utils/logger';
import { config } from './config/env';
import { prisma } from './lib/prisma';
import { setupSwagger } from './config/swagger';

export const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(passport.initialize());

// Setup Swagger documentation
setupSwagger(app);

app.use('/api/auth', authRouter);
app.use('/api/image', imageGenerationRouter);
app.use(errorHandler);

export async function start() {
	try {
		await prisma.$connect();
		logger.info('Connected to PostgreSQL database');
		app.listen(config.port, () => logger.info(`Server listening on port ${config.port}`));
		return app;
	} catch (error) {
		logger.error('Failed to connect to database:', error);
		process.exit(1);
	}
}
