const numberFormat = new Intl.NumberFormat('pt-BR');
const compactFormat = new Intl.NumberFormat('pt-BR', { notation: 'compact', maximumFractionDigits: 1 });
const moneyFormat = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export const formatNumber = (n: number) => numberFormat.format(n);
export const formatCompact = (n: number) => (n < 10_000 ? numberFormat.format(n) : compactFormat.format(n));
export const formatMoney = (cents: number) => moneyFormat.format(cents / 100);

export function formatDate(value: string | Date | null | undefined): string {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function formatDateTime(value: string | Date | null | undefined): string {
  if (!value) return '—';
  return new Date(value).toLocaleString('pt-BR', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/** Dias de calendário (no fuso do navegador) entre duas datas. */
function calendarDays(from: Date, to: Date): number {
  const day = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  return Math.round((day(to) - day(from)) / 86_400_000);
}

/**
 * "há 3 minutos", "ontem", "há 3 dias" — para "último clique". A partir de 24 h
 * conta dias do calendário: contar blocos de 24 h chamaria de "anteontem" um
 * clique de três dias atrás feito mais tarde no dia.
 */
export function formatRelative(value: string | Date | null | undefined, now = Date.now()): string {
  if (!value) return 'nunca';
  const date = new Date(value);
  const seconds = Math.round((now - date.getTime()) / 1000);
  if (seconds < 60) return 'agora há pouco';
  const rtf = new Intl.RelativeTimeFormat('pt-BR', { numeric: 'auto' });
  if (seconds < 3600) return rtf.format(-Math.floor(seconds / 60), 'minute');
  if (seconds < 86_400) return rtf.format(-Math.floor(seconds / 3600), 'hour');
  const days = calendarDays(date, new Date(now));
  if (days < 30) return rtf.format(-days, 'day');
  // Sem "auto" aqui: 30 dias atrás pode ainda ser "este mês".
  const exact = new Intl.RelativeTimeFormat('pt-BR');
  if (days < 365) return exact.format(-Math.floor(days / 30), 'month');
  return exact.format(-Math.floor(days / 365), 'year');
}

/** URL sem protocolo e sem barra final, para exibição. */
export function prettyUrl(url: string): string {
  return url.replace(/^https?:\/\//, '').replace(/\/$/, '');
}

/** Código ISO do país → nome em português ("BR" → "Brasil"). */
export function countryName(code: string | null): string {
  if (!code) return 'Não identificado';
  try {
    return new Intl.DisplayNames(['pt-BR'], { type: 'region' }).of(code) ?? code;
  } catch {
    return code;
  }
}

/** Bandeira em emoji a partir do código ISO do país. */
export function countryFlag(code: string | null): string {
  if (!code || !/^[A-Z]{2}$/.test(code)) return '🌐';
  return String.fromCodePoint(...[...code].map((c) => 0x1f1a5 + c.charCodeAt(0)));
}

const DEVICE_LABEL: Record<string, string> = {
  desktop: 'Computador',
  mobile: 'Celular',
  tablet: 'Tablet',
  other: 'Outro',
};

/** Tipo de aparelho gravado no clique → rótulo em português. */
export function deviceLabel(key: string | null): string {
  return key ? (DEVICE_LABEL[key] ?? key) : 'Não identificado';
}
