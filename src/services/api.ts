import axios, { AxiosError } from 'axios';

/** Em dev usa /api no mesmo origin (proxy do Vite → backend na 3003). */
const API_URL = import.meta.env.DEV ? '/api' : import.meta.env.VITE_API_URL || '/api';

/** Endereço absoluto da API (para exemplos de uso, como o curl das chaves). */
export function apiBaseUrl(): string {
  return new URL(API_URL, window.location.origin).toString().replace(/\/$/, '');
}

export const TOKEN_KEY = 'mini-link.token';
export const USER_KEY = 'mini-link.user';

/** Teto de `limit` aceito pelo backend. */
export const MAX_PAGE_SIZE = 100;

export const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

/** Rotas em que um 401 é resposta esperada da tela (senha errada etc.). */
const AUTH_ATTEMPTS = ['/auth/login', '/auth/register', '/auth/reset-password', '/users/me/password'];

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const url = error.config?.url ?? '';
    const isAttempt = AUTH_ATTEMPTS.some((path) => url.includes(path));
    // Sessão expirada, senha trocada em outro lugar ou conta desativada: limpa e
    // vai ao login pelo history (sem recarregar a página).
    if (error.response?.status === 401 && !isAttempt) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      window.dispatchEvent(new Event('mini-link:logout'));
      if (!['/login', '/'].includes(window.location.pathname)) {
        window.history.pushState({}, '', '/login');
        window.dispatchEvent(new PopStateEvent('popstate'));
      }
    }
    return Promise.reject(error);
  },
);

/** Mensagem amigável (pt-BR) de uma falha da API. */
export function getApiErrorMessage(
  error: unknown,
  fallback = 'Não foi possível concluir. Tente de novo.',
): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { message?: string | string[] } | undefined;
    const msg = data?.message;
    if (error.response?.status === 429) return 'Muitas tentativas seguidas. Aguarde um minuto.';
    if (Array.isArray(msg)) return msg.join(' ');
    if (typeof msg === 'string' && !msg.startsWith('ThrottlerException')) return msg;
    if (!error.response) return 'Sem conexão com o servidor.';
  }
  return fallback;
}

export function apiStatus(error: unknown): number | undefined {
  return axios.isAxiosError(error) ? error.response?.status : undefined;
}
