import { Request, Response, NextFunction } from 'express';
// Validation is handled in routes via middleware
import { authenticateUser, registerUser } from '../services/auth.service';
import { signAccessToken, jwtExtractBearer } from '../utils/jwt';
import { blacklistToken, blacklistAllUserTokens } from '../services/token.service';

export interface UserRequestType extends Request {
	user?: {
		id: string;
		email: string;
		name: string;
		role: string;
		createdAt: Date;
		updatedAt: Date;
	};
}
export async function registerController(req: Request, res: Response, next: NextFunction): Promise<void> {
	try {

		const user = await registerUser(req.body);
		const token = signAccessToken({ userId: user.id, email: user.email, role: user.role });
		const refreshToken = signAccessToken({ userId: user.id, email: user.email, role: user.role });

		res.status(201).json({
			success: true,
			data: {
				user: {
					id: user.id,
					email: user.email,
					name: user.name,
					createdAt: user.createdAt?.toISOString() || new Date().toISOString(),
					updatedAt: user.updatedAt?.toISOString() || new Date().toISOString()
				},
				token,
				refreshToken
			}
		});
	} catch (err) {
		next(err);
	}
}

export async function loginController(req: Request, res: Response, next: NextFunction): Promise<void> {
	try {
		const user = await authenticateUser(req.body);
		const token = signAccessToken({ userId: user.id, email: user.email, role: user.role });
		const refreshToken = signAccessToken({ userId: user.id, email: user.email, role: user.role });

		res.json({
			success: true,
			data: {
				user: {
					id: user.id,
					email: user.email,
					name: user.name,
					createdAt: user.createdAt?.toISOString() || new Date().toISOString(),
					updatedAt: user.updatedAt?.toISOString() || new Date().toISOString()
				},
				token,
				refreshToken
			}
		});
	} catch (err) {
		next(err);
	}
}

export async function profileController(req: UserRequestType, res: Response, next: NextFunction): Promise<void> {
	try {
		const user = req.user;
		if (!user) {
			res.status(401).json({ success: false, message: 'Unauthorized' });
			return;
		}
		res.json({
			success: true,
			data: {
				user: {
					id: user.id,
					email: user.email,
					name: user.name,
					createdAt: user.createdAt?.toISOString() || new Date().toISOString(),
					updatedAt: user.updatedAt?.toISOString() || new Date().toISOString()
				}
			}
		});
	} catch (err) {
		next(err);
	}
}

export async function logoutController(req: Request, res: Response, next: NextFunction): Promise<void> {
	try {
		// Extract token from Authorization header
		const token = jwtExtractBearer(req.headers.authorization);

		if (token) {
			// Blacklist the current token
			await blacklistToken(token);

			// If user is authenticated, blacklist all their tokens
			if (req.user) {
				await blacklistAllUserTokens((req.user as any).id);
			}
		}

		res.json({ success: true, message: 'Logged out successfully. All tokens have been invalidated.' });
	} catch (err) {
		next(err);
	}
}
