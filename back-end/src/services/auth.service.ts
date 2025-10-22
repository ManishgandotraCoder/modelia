import { User, UserDoc } from '../models/User';
import { LoginInput, RegisterInput } from './schemas';

export async function registerUser(input: RegisterInput): Promise<UserDoc> {
	const existing = await User.findByEmail(input.email);
	if (existing) {
		throw new Error('Email already in use');
	}

	const user = await User.create({
		email: input.email,
		name: input.name,
		password: input.password
	});
	return user;
}

export async function authenticateUser(input: LoginInput): Promise<UserDoc> {
	const user = await User.findByEmail(input.email);
	if (!user) {
		throw new Error('Invalid credentials');
	}
	const ok = await user.comparePassword(input.password);
	if (!ok) {
		throw new Error('Invalid credentials');
	}
	return user;
}
