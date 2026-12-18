import type {
  AbuseReport,
  AbuseStatus,
  AdminLink,
  AdminStats,
  AdminUser,
  LinkListStatus,
  Paginated,
  PlanCode,
  ShortLink,
  User,
} from '@/types';
import { api } from './api';

interface ListParams {
  page: number;
  limit: number;
  search?: string;
}

const clean = (params: object) =>
  Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v != null));

export const adminService = {
  async stats() {
    return (await api.get<AdminStats>('/admin/stats')).data;
  },
  async users(params: ListParams & { status?: 'active' | 'inactive' }) {
    return (await api.get<Paginated<AdminUser>>('/admin/users', { params: clean(params) })).data;
  },
  async updateUser(id: string, input: { isActive?: boolean }) {
    return (await api.patch<User>(`/admin/users/${id}`, input)).data;
  },
  async setPlan(id: string, planCode: PlanCode) {
    return (await api.put<{ userId: string; planCode: PlanCode }>(`/admin/users/${id}/plan`, { planCode })).data;
  },
  async links(params: ListParams & { status?: LinkListStatus }) {
    return (await api.get<Paginated<AdminLink>>('/admin/links', { params: clean(params) })).data;
  },
  async blockLink(id: string, reason: string | null) {
    return (await api.post<ShortLink>(`/admin/links/${id}/block`, { reason })).data;
  },
  async unblockLink(id: string) {
    return (await api.post<ShortLink>(`/admin/links/${id}/unblock`)).data;
  },
  async reports(params: ListParams & { status?: AbuseStatus }) {
    return (await api.get<Paginated<AbuseReport>>('/admin/reports', { params: clean(params) })).data;
  },
  async resolveReport(id: string, input: { status: 'resolved' | 'dismissed'; blockLink?: boolean; note?: string | null }) {
    return (await api.patch<AbuseReport>(`/admin/reports/${id}`, input)).data;
  },
};
