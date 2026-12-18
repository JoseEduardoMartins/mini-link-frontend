import type { AccountAnalytics, ClickEntry, LinkAnalytics, Paginated } from '@/types';
import { api } from './api';

export interface PeriodParams {
  from: string;
  to: string;
}

/** Os dias do gráfico seguem o fuso de quem está olhando. */
const tz = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

export const analyticsService = {
  async overview(period: PeriodParams) {
    return (await api.get<AccountAnalytics>('/analytics/overview', { params: { ...period, tz: tz() } })).data;
  },
  async forLink(id: string, period: PeriodParams) {
    return (await api.get<LinkAnalytics>(`/links/${id}/analytics`, { params: { ...period, tz: tz() } })).data;
  },
  async history(id: string, page: number, limit = 20) {
    return (await api.get<Paginated<ClickEntry>>(`/links/${id}/clicks`, { params: { page, limit } })).data;
  },
};
