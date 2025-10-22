import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const required = (key: string, fallback?: string): string => {
	const v = process.env[key] ?? fallback;
	if (!v) {
		throw new Error(`Missing required env var: ${key}`);
	}
	return v;
};

export const config = {
	port: parseInt(process.env['PORT'] || '4000', 10),
	databaseUrl: required('DATABASE_URL'),
	jwt: {
		secret: required('JWT_SECRET'),
		issuer: process.env['JWT_ISSUER'] || 'video-provider',
		audience: process.env['JWT_AUDIENCE'] || 'video-provider-clients',
		expiresIn: process.env['JWT_EXPIRES_IN'] || '1h',
	},
	bcryptSaltRounds: parseInt(process.env['BCRYPT_SALT_ROUNDS'] || '12', 10),
};
