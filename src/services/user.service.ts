import type { User } from '@/types';
import { api } from './api';

export const userService = {
  async updateProfile(name: string) {
    return (await api.patch<User>('/users/me', { name })).data;
  },
  async changePassword(currentPassword: string, newPassword: string) {
    await api.patch('/users/me/password', { currentPassword, newPassword });
  },
  async deleteAccount(password: string) {
    await api.delete('/users/me', { data: { password } });
  },
};
