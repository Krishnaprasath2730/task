export type Role = 'ADMIN' | 'MANAGER' | 'MEMBER';
export type Status = 'ACTIVE' | 'INACTIVE';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: Status;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  success: boolean;
  data: {
    user: User;
    accessToken: string;
  };
  timestamp: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  name: string;
  email: string;
  password: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  timestamp: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export interface DashboardStats {
  totalUsers: number;
  totalAdmins: number;
  totalManagers: number;
  totalMembers: number;
  activeUsers: number;
  inactiveUsers: number;
}

export interface RoleDistribution {
  name: string;
  value: number;
  color: string;
}

export interface UserGrowth {
  month: string;
  users: number;
}

export interface AuditLog {
  id: string;
  userId: string;
  action: string;
  resource: string;
  details: string | null;
  createdAt: string;
  user: {
    name: string;
    email: string;
    role: Role;
  };
}

export interface CreateMemberData {
  name: string;
  email: string;
  password: string;
  role: Role;
  status?: Status;
}

export interface UpdateMemberData {
  name?: string;
  email?: string;
  password?: string;
  role?: Role;
  status?: Status;
}

export interface MembersQuery {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}
