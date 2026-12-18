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

/** "há 3 min", "há 2 dias" — para "último clique". */
export function formatRelative(value: string | Date | null | undefined, now = Date.now()): string {
  if (!value) return 'nunca';
  const seconds = Math.round((now - new Date(value).getTime()) / 1000);
  if (seconds < 60) return 'agora há pouco';
  const rtf = new Intl.RelativeTimeFormat('pt-BR', { numeric: 'auto' });
  const steps: [Intl.RelativeTimeFormatUnit, number][] = [
    ['minute', 60],
    ['hour', 3600],
    ['day', 86400],
    ['month', 2592000],
    ['year', 31536000],
  ];
  let unit: Intl.RelativeTimeFormatUnit = 'minute';
  let size = 60;
  for (const [u, s] of steps) if (seconds >= s) [unit, size] = [u, s];
  return rtf.format(-Math.floor(seconds / size), unit);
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
