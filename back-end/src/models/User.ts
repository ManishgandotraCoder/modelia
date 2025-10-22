import bcrypt from 'bcrypt';
import { prisma } from '../lib/prisma';
import { User as PrismaUser, UserRole } from '@prisma/client';

export interface UserDoc extends PrismaUser {
	// eslint-disable-next-line no-unused-vars
	comparePassword(_password: string): Promise<boolean>;
}

export class User {
	static async create(data: {
		email: string;
		name: string;
		password: string;
		role?: UserRole;
	}): Promise<UserDoc> {
		const passwordHash = await bcrypt.hash(data.password, 12);

		const user = await prisma.user.create({
			data: {
				email: data.email,
				name: data.name,
				passwordHash,
				role: data.role || 'USER',
			},
		});

		return Object.assign(user, {
			async comparePassword(_password: string): Promise<boolean> {
				return bcrypt.compare(_password, (this as any).passwordHash);
			}
		});
	}

	static async findByEmail(email: string): Promise<UserDoc | null> {
		const user = await prisma.user.findUnique({
			where: { email }
		});

		if (!user) return null;

		return Object.assign(user, {
			async comparePassword(_password: string): Promise<boolean> {
				return bcrypt.compare(_password, (this as any).passwordHash);
			}
		});
	}

	static async findById(id: string): Promise<UserDoc | null> {
		const user = await prisma.user.findUnique({
			where: { id }
		});

		if (!user) return null;

		return Object.assign(user, {
			async comparePassword(_password: string): Promise<boolean> {
				return bcrypt.compare(_password, (this as any).passwordHash);
			}
		});
	}

	static async update(id: string, data: Partial<{
		email: string;
		name: string;
		password: string;
		role: UserRole;
	}>): Promise<UserDoc | null> {
		const updateData: any = { ...data };

		if (data.password) {
			updateData.passwordHash = await bcrypt.hash(data.password, 12);
			delete updateData.password;
		}

		const user = await prisma.user.update({
			where: { id },
			data: updateData
		});

		return Object.assign(user, {
			async comparePassword(_password: string): Promise<boolean> {
				return bcrypt.compare(_password, (this as any).passwordHash);
			}
		});
	}

	static async delete(id: string): Promise<boolean> {
		try {
			await prisma.user.delete({
				where: { id }
			});
			return true;
		} catch {
			return false;
		}
	}
}