import { prisma } from '../lib/prisma';
import { TokenBlacklist as PrismaTokenBlacklist } from '@prisma/client';

export interface TokenBlacklistDoc extends PrismaTokenBlacklist { }

export class TokenBlacklist {
    static async create(data: {
        token: string;
        userId: string;
        expiresAt: Date;
    }): Promise<TokenBlacklistDoc> {
        return await prisma.tokenBlacklist.create({
            data
        });
    }

    static async findByToken(token: string): Promise<TokenBlacklistDoc | null> {
        return await prisma.tokenBlacklist.findUnique({
            where: { token }
        });
    }

    static async isTokenBlacklisted(token: string): Promise<boolean> {
        const blacklistedToken = await this.findByToken(token);
        if (!blacklistedToken) return false;

        // Check if token has expired
        if (blacklistedToken.expiresAt < new Date()) {
            // Delete expired token
            await this.deleteByToken(token);
            return false;
        }

        return true;
    }

    static async deleteByToken(token: string): Promise<boolean> {
        try {
            await prisma.tokenBlacklist.delete({
                where: { token }
            });
            return true;
        } catch {
            return false;
        }
    }

    static async deleteExpiredTokens(): Promise<number> {
        const result = await prisma.tokenBlacklist.deleteMany({
            where: {
                expiresAt: {
                    lt: new Date()
                }
            }
        });
        return result.count;
    }

    static async deleteByUserId(userId: string): Promise<number> {
        const result = await prisma.tokenBlacklist.deleteMany({
            where: { userId }
        });
        return result.count;
    }
}
