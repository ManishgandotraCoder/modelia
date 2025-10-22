import jwt from 'jsonwebtoken';
import { config } from '../config/env';
import { isTokenBlacklisted } from '../services/token.service';

export type JwtPayload = {
	userId: string;
	email: string;
	role: 'USER' | 'ADMIN';
	exp?: number;
	iat?: number;
	aud?: string;
	iss?: string;
};

export const signAccessToken = (payload: JwtPayload): string => {
	return jwt.sign(payload, config.jwt.secret, {
		algorithm: 'HS256',
		expiresIn: config.jwt.expiresIn as any,
		issuer: config.jwt.issuer,
		audience: config.jwt.audience,
	});
};

export const verifyAccessToken = async (token: string): Promise<JwtPayload> => {
	// Check if token is blacklisted
	const isBlacklisted = await isTokenBlacklisted(token);
	if (isBlacklisted) {
		throw new Error('Token has been invalidated');
	}

	return jwt.verify(token, config.jwt.secret, {
		algorithms: ['HS256'],
		issuer: config.jwt.issuer,
		audience: config.jwt.audience,
	}) as JwtPayload;
};

export const jwtExtractBearer = (authHeader?: string): string | null => {
	const auth = authHeader || '';
	if (!auth.startsWith('Bearer ')) return null;
	return auth.slice(7);
};
