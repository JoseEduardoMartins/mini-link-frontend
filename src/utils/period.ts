export type PeriodPreset = '7d' | '30d' | '90d' | 'custom';

export interface PeriodValue {
  preset: PeriodPreset;
  /** AAAA-MM-DD, inclusivos */
  from: string;
  to: string;
}

export const PRESET_DAYS: Record<Exclude<PeriodPreset, 'custom'>, number> = { '7d': 7, '30d': 30, '90d': 90 };

/** Dia local (AAAA-MM-DD) de uma data, sem passar por UTC. */
export function localDay(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function shiftDay(day: string, n: number): string {
  const [y, m, d] = day.split('-').map(Number);
  return localDay(new Date(y, m - 1, d + n));
}

export function presetPeriod(preset: Exclude<PeriodPreset, 'custom'>, today = localDay()): PeriodValue {
  return { preset, from: shiftDay(today, -(PRESET_DAYS[preset] - 1)), to: today };
}

/** "17 dez" a partir de AAAA-MM-DD (sem conversão de fuso). */
export function shortDay(day: string): string {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' })
    .replace(/\s+de\s+/, ' ')
    .replace('.', '');
}

/** "qua., 17 de dez." para tooltips. */
export function longDay(day: string): string {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric', month: 'long' });
}

/** "17 nov – 17 dez" */
export function periodLabel(from: string, to: string): string {
  return from === to ? shortDay(from) : `${shortDay(from)} – ${shortDay(to)}`;
}
