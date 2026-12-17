import type { ShortLink } from '@/types';

export type LinkState = 'active' | 'expired' | 'blocked';

export function linkState(link: Pick<ShortLink, 'status' | 'expiresAt'>, now = Date.now()): LinkState {
  if (link.status === 'blocked') return 'blocked';
  if (link.expiresAt && new Date(link.expiresAt).getTime() <= now) return 'expired';
  return 'active';
}

export const LINK_STATE_LABEL: Record<LinkState, string> = {
  active: 'Ativo',
  expired: 'Expirado',
  blocked: 'Bloqueado',
};

/** Date → valor de <input type="datetime-local"> no fuso do navegador. */
export function toDateTimeLocal(value: string | Date | null | undefined): string {
  if (!value) return '';
  const d = new Date(value);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** Valor do datetime-local (hora local) → ISO com fuso, para a API. */
export function fromDateTimeLocal(value: string): string | null {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}
