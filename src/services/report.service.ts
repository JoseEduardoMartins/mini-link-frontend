import type { AbuseReason } from '@/types';
import { api } from './api';

export interface ReportInput {
  code: string;
  reason: AbuseReason;
  details?: string | null;
  reporterEmail?: string | null;
}

export const reportService = {
  async create(input: ReportInput) {
    await api.post('/reports', input);
  },
};
