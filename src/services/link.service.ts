import type { CampaignSummary, LinkListSort, LinkListStatus, Paginated, QrSettings, ShortLink } from '@/types';
import { api } from './api';

export interface LinkListParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: LinkListStatus;
  campaign?: string;
  sort?: LinkListSort;
  order?: 'asc' | 'desc';
}

export interface CreateLinkInput {
  originalUrl: string;
  title?: string | null;
  code?: string | null;
  expiresAt?: string | null;
}

export type UpdateLinkInput = Omit<CreateLinkInput, 'code'>;

export type CodeAvailability = { available: true } | { available: false; reason: string };

export const linkService = {
  async list(params: LinkListParams) {
    const clean = Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v != null));
    return (await api.get<Paginated<ShortLink>>('/links', { params: clean })).data;
  },
  async campaigns() {
    return (await api.get<CampaignSummary[]>('/links/campaigns')).data;
  },
  async get(id: string) {
    return (await api.get<ShortLink>(`/links/${id}`)).data;
  },
  async create(input: CreateLinkInput) {
    return (await api.post<ShortLink>('/links', input)).data;
  },
  async update(id: string, input: UpdateLinkInput) {
    return (await api.patch<ShortLink>(`/links/${id}`, input)).data;
  },
  async remove(id: string) {
    await api.delete(`/links/${id}`);
  },
  async checkCode(code: string) {
    return (await api.get<CodeAvailability>('/links/check-code', { params: { code } })).data;
  },
  async qrSettings(id: string) {
    return (await api.get<QrSettings>(`/links/${id}/qr/settings`)).data;
  },
  async saveQrSettings(id: string, settings: Partial<Omit<QrSettings, 'urlId'>>) {
    return (await api.put<QrSettings>(`/links/${id}/qr/settings`, settings)).data;
  },
  /** Imagem do QR (precisa do token, por isso vem como blob e não como <img src>). */
  async qrImage(id: string, format: 'png' | 'svg') {
    return (await api.get<Blob>(`/links/${id}/qr`, { params: { format }, responseType: 'blob' })).data;
  },
};
