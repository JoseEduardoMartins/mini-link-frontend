import type { AuthResponse, User } from '@/types';
import { api, TOKEN_KEY, USER_KEY } from './api';

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput extends LoginInput {
  name: string;
}

export const authService = {
  async login(input: LoginInput) {
    return (await api.post<AuthResponse>('/auth/login', input)).data;
  },
  async register(input: RegisterInput) {
    return (await api.post<AuthResponse>('/auth/register', input)).data;
  },
  async me() {
    return (await api.get<User>('/auth/me')).data;
  },
  async forgotPassword(email: string) {
    await api.post('/auth/forgot-password', { email });
  },
  async resetPassword(token: string, newPassword: string) {
    await api.post('/auth/reset-password', { token, newPassword });
  },
  save(auth: { accessToken: string; user: User }) {
    localStorage.setItem(TOKEN_KEY, auth.accessToken);
    localStorage.setItem(USER_KEY, JSON.stringify(auth.user));
  },
  saveUser(user: User) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  },
  clear() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },
  storedToken() {
    return localStorage.getItem(TOKEN_KEY);
  },
  storedUser(): User | null {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? (JSON.parse(raw) as User) : null;
    } catch {
      return null;
    }
  },
};
