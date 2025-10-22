import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { AuthState, LoginRequest, RegisterRequest, AuthResponse, User } from '../../types/auth';
import { apiClient } from '../../utils/api';

const initialState: AuthState = {
    user: null,
    token: null,
    refreshToken: null,
    isAuthenticated: false,
    loading: false,
    error: null,
};

// Load initial state from localStorage
const loadInitialState = (): Partial<AuthState> => {
    try {
        const token = localStorage.getItem('token');
        const refreshToken = localStorage.getItem('refreshToken');
        const userStr = localStorage.getItem('user');

        console.log('Loading initial state from localStorage:', { token: !!token, refreshToken: !!refreshToken, userStr: !!userStr });

        if (token && userStr) {
            const user = JSON.parse(userStr);
            console.log('Found existing auth data, setting isAuthenticated to true');
            return {
                user,
                token,
                refreshToken,
                isAuthenticated: true,
            };
        }
    } catch (error) {
        console.error('Error loading initial state:', error);
    }

    console.log('No existing auth data found, setting isAuthenticated to false');
    return {
        user: null,
        token: null,
        refreshToken: null,
        isAuthenticated: false,
    };
};

// Initialize state with localStorage data
const initialAuthState = { ...initialState, ...loadInitialState() };

export const login = createAsyncThunk(
    'auth/login',
    async (credentials: LoginRequest, { rejectWithValue }) => {
        try {
            console.log('Making login API call...');
            const response = await apiClient.post<AuthResponse>('/auth/login', credentials);
            console.log('API response received:', response);
            return response.data;
        } catch (error: any) {
            console.log('API call failed:', error);

            // Handle specific error cases
            if (error.status === 401) {
                return rejectWithValue('Invalid email or password. Please check your credentials and try again.');
            } else if (error.status === 404) {
                return rejectWithValue('User not found. Please check your email address.');
            } else if (error.status === 429) {
                return rejectWithValue('Too many login attempts. Please wait a few minutes before trying again.');
            } else if (error.status === 500) {
                return rejectWithValue('Server error. Please try again later.');
            } else if (error.status === 0) {
                return rejectWithValue('Network error. Please check your internet connection.');
            } else {
                return rejectWithValue(error.message || 'Login failed. Please try again.');
            }
        }
    }
);

export const register = createAsyncThunk(
    'auth/register',
    async (userData: RegisterRequest, { rejectWithValue }) => {
        try {
            const response = await apiClient.post<AuthResponse>('/auth/register', userData);
            return response.data;
        } catch (error: any) {
            // Handle specific error cases
            if (error.status === 400) {
                if (error.data?.message?.includes('email')) {
                    return rejectWithValue('This email address is already registered. Please use a different email or try logging in.');
                } else if (error.data?.message?.includes('password')) {
                    return rejectWithValue('Password does not meet requirements. Please use a stronger password.');
                } else {
                    return rejectWithValue('Invalid registration data. Please check your information and try again.');
                }
            } else if (error.status === 409) {
                return rejectWithValue('An account with this email already exists. Please use a different email or try logging in.');
            } else if (error.status === 422) {
                return rejectWithValue('Please check your information. Some fields may be invalid.');
            } else if (error.status === 500) {
                return rejectWithValue('Server error. Please try again later.');
            } else if (error.status === 0) {
                return rejectWithValue('Network error. Please check your internet connection.');
            } else {
                return rejectWithValue(error.message || 'Registration failed. Please try again.');
            }
        }
    }
);

export const logout = createAsyncThunk(
    'auth/logout',
    async (_, { rejectWithValue }) => {
        try {
            await apiClient.post('/auth/logout');
            return true;
        } catch (error: any) {
            return rejectWithValue(error.message || 'Logout failed');
        }
    }
);

export const refreshToken = createAsyncThunk(
    'auth/refreshToken',
    async (_, { getState, rejectWithValue }) => {
        try {
            const state = getState() as { auth: AuthState };
            const refreshTokenValue = state.auth.refreshToken;

            if (!refreshTokenValue) {
                throw new Error('No refresh token available');
            }

            const response = await apiClient.post<AuthResponse>('/auth/refresh', {
                refreshToken: refreshTokenValue,
            });

            return response.data;
        } catch (error: any) {
            return rejectWithValue(error.message || 'Token refresh failed');
        }
    }
);

export const getCurrentUser = createAsyncThunk(
    'auth/getCurrentUser',
    async (_, { rejectWithValue }) => {
        try {
            const response = await apiClient.get<User>('/auth/me');
            return response.data;
        } catch (error: any) {
            return rejectWithValue(error.message || 'Failed to get current user');
        }
    }
);

const authSlice = createSlice({
    name: 'auth',
    initialState: initialAuthState,
    reducers: {
        clearError: (state) => {
            state.error = null;
        },
        clearAuth: (state) => {
            state.user = null;
            state.token = null;
            state.refreshToken = null;
            state.isAuthenticated = false;
            state.loading = false;
            state.error = null;

            // Clear localStorage
            localStorage.removeItem('token');
            localStorage.removeItem('refreshToken');
            localStorage.removeItem('user');
        },
    },
    extraReducers: (builder) => {
        builder
            // Login
            .addCase(login.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(login.fulfilled, (state, action: PayloadAction<AuthResponse>) => {
                console.log('Login fulfilled, updating state with:', action.payload);
                state.loading = false;
                state.user = action.payload.user;
                state.token = action.payload.token;
                state.refreshToken = action.payload.refreshToken;
                state.isAuthenticated = true;
                state.error = null;

                // Save to localStorage
                localStorage.setItem('token', action.payload.token);
                localStorage.setItem('refreshToken', action.payload.refreshToken);
                localStorage.setItem('user', JSON.stringify(action.payload.user));
                console.log('Auth state updated, isAuthenticated:', true);
            })
            .addCase(login.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })

            // Register
            .addCase(register.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(register.fulfilled, (state, action: PayloadAction<AuthResponse>) => {
                state.loading = false;
                state.user = action.payload.user;
                state.token = action.payload.token;
                state.refreshToken = action.payload.refreshToken;
                state.isAuthenticated = true;
                state.error = null;

                // Save to localStorage
                localStorage.setItem('token', action.payload.token);
                localStorage.setItem('refreshToken', action.payload.refreshToken);
                localStorage.setItem('user', JSON.stringify(action.payload.user));
            })
            .addCase(register.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })

            // Logout
            .addCase(logout.pending, (state) => {
                state.loading = true;
            })
            .addCase(logout.fulfilled, (state) => {
                state.loading = false;
                state.user = null;
                state.token = null;
                state.refreshToken = null;
                state.isAuthenticated = false;
                state.error = null;

                // Clear localStorage
                localStorage.removeItem('token');
                localStorage.removeItem('refreshToken');
                localStorage.removeItem('user');
            })
            .addCase(logout.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })

            // Refresh Token
            .addCase(refreshToken.pending, (state) => {
                state.loading = true;
            })
            .addCase(refreshToken.fulfilled, (state, action: PayloadAction<AuthResponse>) => {
                state.loading = false;
                state.token = action.payload.token;
                state.refreshToken = action.payload.refreshToken;
                state.error = null;

                // Update localStorage
                localStorage.setItem('token', action.payload.token);
                localStorage.setItem('refreshToken', action.payload.refreshToken);
            })
            .addCase(refreshToken.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
                // Clear auth state on refresh failure
                state.user = null;
                state.token = null;
                state.refreshToken = null;
                state.isAuthenticated = false;

                localStorage.removeItem('token');
                localStorage.removeItem('refreshToken');
                localStorage.removeItem('user');
            })

            // Get Current User
            .addCase(getCurrentUser.pending, (state) => {
                state.loading = true;
            })
            .addCase(getCurrentUser.fulfilled, (state, action: PayloadAction<User>) => {
                state.loading = false;
                state.user = action.payload;
                state.error = null;

                // Update localStorage
                localStorage.setItem('user', JSON.stringify(action.payload));
            })
            .addCase(getCurrentUser.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            });
    },
});

export const { clearError, clearAuth } = authSlice.actions;
export default authSlice.reducer;