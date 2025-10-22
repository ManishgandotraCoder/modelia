import { registerUser, authenticateUser } from '../../services/auth.service';
import { User } from '../../models/User';

// Mock the User model
jest.mock('../../models/User');

describe('Auth Service', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('registerUser', () => {
        const validInput = {
            email: 'test@example.com',
            name: 'Test User',
            password: 'password123'
        };

        it('should register a new user successfully', async () => {
            const mockUser = {
                id: 'user-123',
                email: 'test@example.com',
                name: 'Test User',
                role: 'user',
                createdAt: new Date(),
                updatedAt: new Date(),
                comparePassword: jest.fn()
            };

            (User.findByEmail as jest.Mock).mockResolvedValue(null);
            (User.create as jest.Mock).mockResolvedValue(mockUser);

            const result = await registerUser(validInput);

            expect(User.findByEmail).toHaveBeenCalledWith(validInput.email);
            expect(User.create).toHaveBeenCalledWith(validInput);
            expect(result).toEqual(mockUser);
        });

        it('should throw error for existing email', async () => {
            const existingUser = {
                id: 'existing-user',
                email: 'test@example.com',
                name: 'Existing User'
            };

            (User.findByEmail as jest.Mock).mockResolvedValue(existingUser);

            await expect(registerUser(validInput)).rejects.toThrow('Email already in use');
            expect(User.create).not.toHaveBeenCalled();
        });

        it('should propagate database errors', async () => {
            (User.findByEmail as jest.Mock).mockResolvedValue(null);
            (User.create as jest.Mock).mockRejectedValue(new Error('Database connection failed'));

            await expect(registerUser(validInput)).rejects.toThrow('Database connection failed');
        });
    });

    describe('authenticateUser', () => {
        const validInput = {
            email: 'test@example.com',
            password: 'password123'
        };

        it('should authenticate user with correct credentials', async () => {
            const mockUser = {
                id: 'user-123',
                email: 'test@example.com',
                name: 'Test User',
                role: 'user',
                comparePassword: jest.fn().mockResolvedValue(true)
            };

            (User.findByEmail as jest.Mock).mockResolvedValue(mockUser);

            const result = await authenticateUser(validInput);

            expect(User.findByEmail).toHaveBeenCalledWith(validInput.email);
            expect(mockUser.comparePassword).toHaveBeenCalledWith(validInput.password);
            expect(result).toEqual(mockUser);
        });

        it('should throw error for non-existent user', async () => {
            (User.findByEmail as jest.Mock).mockResolvedValue(null);

            await expect(authenticateUser(validInput)).rejects.toThrow('Invalid credentials');
        });

        it('should throw error for incorrect password', async () => {
            const mockUser = {
                id: 'user-123',
                email: 'test@example.com',
                name: 'Test User',
                role: 'user',
                comparePassword: jest.fn().mockResolvedValue(false)
            };

            (User.findByEmail as jest.Mock).mockResolvedValue(mockUser);

            await expect(authenticateUser(validInput)).rejects.toThrow('Invalid credentials');
            expect(mockUser.comparePassword).toHaveBeenCalledWith(validInput.password);
        });

        it('should propagate database errors', async () => {
            (User.findByEmail as jest.Mock).mockRejectedValue(new Error('Database connection failed'));

            await expect(authenticateUser(validInput)).rejects.toThrow('Database connection failed');
        });
    });
});
