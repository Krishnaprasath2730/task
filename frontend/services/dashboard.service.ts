import api from './api';
import type {
  ApiResponse,
  DashboardStats,
  RoleDistribution,
  UserGrowth,
  AuditLog,
} from '@/types';

export const dashboardService = {
  async getStats() {
    const { data } = await api.get<ApiResponse<DashboardStats>>('/dashboard/stats');
    return data.data;
  },

  async getRoleDistribution() {
    const { data } = await api.get<ApiResponse<RoleDistribution[]>>(
      '/dashboard/role-distribution',
    );
    return data.data;
  },

  async getUserGrowth() {
    const { data } = await api.get<ApiResponse<UserGrowth[]>>('/dashboard/user-growth');
    return data.data;
  },

  async getRecentActivity() {
    const { data } = await api.get<ApiResponse<AuditLog[]>>('/dashboard/recent-activity');
    return data.data;
  },
};
