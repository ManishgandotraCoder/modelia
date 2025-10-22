import jwt from 'jsonwebtoken';
import { TokenBlacklist } from '../models/TokenBlacklist';
import { JwtPayload } from '../utils/jwt';

export async function blacklistToken(token: string): Promise<void> {
    try {
        // Decode the token to get expiration time
        const decoded = jwt.decode(token) as JwtPayload;
        if (!decoded || !decoded.exp) {
            throw new Error('Invalid token');
        }

        // Calculate expiration date
        const expiresAt = new Date(decoded.exp * 1000);

        // Add token to blacklist
        await TokenBlacklist.create({
            token,
            userId: decoded.userId,
            expiresAt,
        });
    } catch {
        throw new Error('Failed to blacklist token');
    }
}

export async function isTokenBlacklisted(token: string): Promise<boolean> {
    try {
        return await TokenBlacklist.isTokenBlacklisted(token);
    } catch {
        return false;
    }
}

export async function blacklistAllUserTokens(userId: string): Promise<void> {
    try {
        // Delete all tokens for the user
        await TokenBlacklist.deleteByUserId(userId);
    } catch {
        throw new Error('Failed to blacklist user tokens');
    }
}
