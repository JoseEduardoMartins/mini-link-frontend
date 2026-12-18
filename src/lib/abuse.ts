import type { AbuseReason, AbuseStatus } from '@/types';

export const ABUSE_REASON_LABEL: Record<AbuseReason, string> = {
  phishing: 'Golpe ou roubo de dados',
  malware: 'Vírus ou programa malicioso',
  spam: 'Spam',
  illegal: 'Conteúdo ilegal',
  other: 'Outro motivo',
};

export const ABUSE_STATUS_LABEL: Record<AbuseStatus, string> = {
  open: 'Aberta',
  resolved: 'Resolvida',
  dismissed: 'Descartada',
};

/**
 * Aceita o código ("aZ3k9Qx") ou o link curto inteiro
 * ("https://mini-link.app/aZ3k9Qx") e devolve só o código.
 */
export function extractCode(input: string): string {
  const value = input.trim();
  if (!value) return '';
  try {
    const url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
    if (value.includes('/')) return url.pathname.split('/').filter(Boolean).pop() ?? '';
  } catch {
    /* não é URL: segue como código */
  }
  return value.replace(/^\/+|\/+$/g, '');
}
