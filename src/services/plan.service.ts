import type { ApiKey, Plan, SubscriptionInfo } from '@/types';
import { api } from './api';

export const planService = {
  async list() {
    return (await api.get<Plan[]>('/plans')).data;
  },
  async mine() {
    return (await api.get<SubscriptionInfo>('/subscription/me')).data;
  },
};

export const apiKeyService = {
  async list() {
    return (await api.get<ApiKey[]>('/api-keys')).data;
  },
  /** A chave inteira só vem nesta resposta. */
  async create(name: string) {
    return (await api.post<{ apiKey: ApiKey; key: string }>('/api-keys', { name })).data;
  },
  async revoke(id: string) {
    await api.delete(`/api-keys/${id}`);
  },
};
