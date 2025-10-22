import axios from 'axios';
import type { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import type { ApiResponse, ApiError } from '../types/api';

class ApiClient {
    private client: AxiosInstance;

    constructor() {
        this.client = axios.create({
            baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api',
            timeout: 10000,
            headers: {
                'Content-Type': 'application/json',
            },
        });

        this.setupInterceptors();
    }

    private setupInterceptors() {
        // Request interceptor to add auth token
        this.client.interceptors.request.use(
            (config) => {
                const token = localStorage.getItem('token');
                if (token) {
                    config.headers.Authorization = `Bearer ${token}`;
                }
                return config;
            },
            (error) => {
                return Promise.reject(error);
            }
        );

        // Response interceptor for error handling
        this.client.interceptors.response.use(
            (response: AxiosResponse) => {
                return response;
            },
            (error) => {
                if (error.response?.status === 401) {
                    // Token expired or invalid
                    localStorage.removeItem('token');
                    localStorage.removeItem('refreshToken');
                    localStorage.removeItem('user');
                    window.location.href = '/login';
                }
                return Promise.reject(this.handleError(error));
            }
        );
    }

    private handleError(error: any): ApiError {
        if (error.response) {
            // Server responded with error status
            const status = error.response.status;
            const data = error.response.data;

            // Extract more specific error messages
            let message = 'An error occurred';

            if (data?.message) {
                message = data.message;
            } else if (data?.error) {
                message = data.error;
            } else if (data?.errors && Array.isArray(data.errors)) {
                message = data.errors.join(', ');
            } else if (data?.errors && typeof data.errors === 'object') {
                // Handle validation errors object
                const errorMessages = Object.values(data.errors).flat();
                message = errorMessages.join(', ');
            } else {
                // Default messages based on status codes
                switch (status) {
                    case 400:
                        message = 'Bad request. Please check your data.';
                        break;
                    case 401:
                        message = 'Unauthorized. Please check your credentials.';
                        break;
                    case 403:
                        message = 'Forbidden. You do not have permission to access this resource.';
                        break;
                    case 404:
                        message = 'Resource not found.';
                        break;
                    case 409:
                        message = 'Conflict. Resource already exists.';
                        break;
                    case 422:
                        message = 'Validation error. Please check your input.';
                        break;
                    case 429:
                        message = 'Too many requests. Please try again later.';
                        break;
                    case 500:
                        message = 'Internal server error. Please try again later.';
                        break;
                    default:
                        message = `Error ${status}: ${data?.message || 'An error occurred'}`;
                }
            }

            return {
                message,
                status,
                data,
            };
        } else if (error.request) {
            // Request was made but no response received
            return {
                message: 'Network error. Please check your internet connection and try again.',
                status: 0,
            };
        } else {
            // Something else happened
            return {
                message: error.message || 'An unexpected error occurred',
                status: 0,
            };
        }
    }

    async get<T = any>(url: string, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
        const response = await this.client.get(url, config);
        return response.data;
    }

    async post<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
        const response = await this.client.post(url, data, config);
        return response.data;
    }

    async put<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
        const response = await this.client.put(url, data, config);
        return response.data;
    }

    async patch<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
        const response = await this.client.patch(url, data, config);
        return response.data;
    }

    async delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
        const response = await this.client.delete(url, config);
        return response.data;
    }
}

export const apiClient = new ApiClient();
export default apiClient;
