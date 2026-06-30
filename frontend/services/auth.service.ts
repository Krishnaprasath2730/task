import api from './api';
import type { LoginCredentials, RegisterCredentials, User, ApiResponse } from '@/types';

export const authService = {
  async login(credentials: LoginCredentials) {
    const { data } = await api.post<ApiResponse<{ user: User; accessToken: string }>>(
      '/auth/login',
      credentials,
    );
    return data.data;
  },

  async register(credentials: RegisterCredentials) {
    const { data } = await api.post<ApiResponse<{ message: string; user: User }>>(
      '/auth/register',
      credentials,
    );
    return data.data;
  },

  async refresh() {
    const { data } = await api.post<ApiResponse<{ user: User; accessToken: string }>>(
      '/auth/refresh',
    );
    return data.data;
  },

  async logout() {
    const { data } = await api.post<ApiResponse<{ message: string }>>('/auth/logout');
    return data.data;
  },

  async getProfile() {
    const { data } = await api.get<ApiResponse<User>>('/auth/profile');
    return data.data;
  },
};
