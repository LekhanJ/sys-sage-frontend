import axios, { type AxiosInstance, type AxiosResponse } from 'axios';
import type { AddSystemRequest, ApiResponse, AuthResponse, LoginRequest, RegisterRequest, UpdateSystemRequest } from './types';

class ApiService {
  private api: AxiosInstance;
  private baseURL = 'http://localhost:8080/api';

  constructor() {
    this.api = axios.create({
      baseURL: this.baseURL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor to add auth token
    this.api.interceptors.request.use(
      (config) => {
        const token = this.getAccessToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor to handle token refresh
    this.api.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;

          try {
            await this.refreshToken();
            const token = this.getAccessToken();
            if (token) {
              originalRequest.headers.Authorization = `Bearer ${token}`;
              return this.api(originalRequest);
            }
          } catch (refreshError) {
            this.logout();
            window.location.href = '/login';
          }
        }

        return Promise.reject(error);
      }
    );
  }

  // Token management
  private getAccessToken(): string | null {
    return localStorage.getItem('accessToken');
  }

  private getRefreshToken(): string | null {
    return localStorage.getItem('refreshToken');
  }

  private setTokens(accessToken: string, refreshToken: string): void {
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
  }

  private clearTokens(): void {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
  }

  // Auth methods
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    const response: AxiosResponse<AuthResponse> = await this.api.post('/auth/login', credentials);
    
    if (response.data.success && response.data.data) {
      this.setTokens(response.data.data.accessToken, response.data.data.refreshToken);
    }
    
    return response.data;
  }

  async register(userData: RegisterRequest): Promise<AuthResponse> {
    const response: AxiosResponse<AuthResponse> = await this.api.post('/auth/register', userData);
    
    if (response.data.success && response.data.data) {
      this.setTokens(response.data.data.accessToken, response.data.data.refreshToken);
    }
    
    return response.data;
  }

  async refreshToken(): Promise<void> {
    const refreshToken = this.getRefreshToken();
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    const response: AxiosResponse<AuthResponse> = await this.api.post('/auth/refresh', {}, {
      headers: {
        Authorization: `Bearer ${refreshToken}`,
      },
    });

    if (response.data.success && response.data.data) {
      this.setTokens(response.data.data.accessToken, response.data.data.refreshToken);
    } else {
      throw new Error('Token refresh failed');
    }
  }

  logout(): void {
    this.clearTokens();
  }

  isAuthenticated(): boolean {
    return !!this.getAccessToken();
  }

  // System methods
  async addSystem(systemData: AddSystemRequest): Promise<any> {
    const response = await this.api.post('/systems/add', systemData);
    return response.data;
  }

  async listSystems(): Promise<any> {
    const response = await this.api.get('/systems/list');
    return response.data;
  }

  async updateSystem(machineId: number, updateData: UpdateSystemRequest): Promise<any> {
    const response = await this.api.put(`/systems/${machineId}`, updateData);
    return response.data;
  }

  async deleteSystem(machineId: number): Promise<ApiResponse> {
    const response: AxiosResponse<ApiResponse> = await this.api.delete(`/systems/${machineId}`);
    return response.data;
  }

  async regenerateTokens(machineId: number): Promise<any> {
    const response = await this.api.post(`/systems/${machineId}/regenerate-tokens`);
    return response.data;
  }

  // Dashboard methods
  async getDashboardOverview(): Promise<any> {
    const response = await this.api.get('/dashboard/overview');
    return response.data;
  }

  async getMachineMetrics(machineId: number, hours: number = 24): Promise<any> {
    const response = await this.api.get(`/dashboard/machine/${machineId}/metrics`, {
      params: { hours },
    });
    return response.data;
  }
}

export const apiService = new ApiService();