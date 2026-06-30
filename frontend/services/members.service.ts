import api from './api';
import type {
  User,
  ApiResponse,
  PaginatedResponse,
  CreateMemberData,
  UpdateMemberData,
  MembersQuery,
} from '@/types';

export const membersService = {
  async getAll(query: MembersQuery = {}) {
    const params = new URLSearchParams();
    if (query.page) params.append('page', String(query.page));
    if (query.limit) params.append('limit', String(query.limit));
    if (query.search) params.append('search', query.search);
    if (query.sortBy) params.append('sortBy', query.sortBy);
    if (query.sortOrder) params.append('sortOrder', query.sortOrder);

    const { data } = await api.get<ApiResponse<PaginatedResponse<User>>>(
      `/members?${params.toString()}`,
    );
    return data.data;
  },

  async getById(id: string) {
    const { data } = await api.get<ApiResponse<User>>(`/members/${id}`);
    return data.data;
  },

  async create(memberData: CreateMemberData) {
    const { data } = await api.post<ApiResponse<User>>('/members', memberData);
    return data.data;
  },

  async update(id: string, memberData: UpdateMemberData) {
    const { data } = await api.put<ApiResponse<User>>(`/members/${id}`, memberData);
    return data.data;
  },

  async delete(id: string) {
    const { data } = await api.delete<ApiResponse<{ message: string }>>(`/members/${id}`);
    return data.data;
  },
};
