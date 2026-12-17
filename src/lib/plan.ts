import type { Plan, PlanUsage } from '@/types';
import { formatNumber } from '@/utils/format';

/** "12 de 30 links criados este mês" ou, sem teto, "12 links criados este mês". */
export function usageLabel(usage: PlanUsage): string {
  const n = usage.linksThisMonth;
  if (usage.maxLinksPerMonth === null) return `${formatNumber(n)} ${n === 1 ? 'link criado' : 'links criados'} este mês`;
  return `${formatNumber(n)} de ${formatNumber(usage.maxLinksPerMonth)} links criados este mês`;
}

/** O que o plano oferece, em frases curtas (cartão de plano e configurações). */
export function planFeatures(plan: Plan): string[] {
  return [
    plan.maxLinksPerMonth === null
      ? 'Links ilimitados'
      : `${formatNumber(plan.maxLinksPerMonth)} links por mês`,
    `Estatísticas dos últimos ${plan.analyticsDays} dias`,
    'QR Code em PNG e SVG',
    ...(plan.customCodes ? ['Endereço personalizado'] : []),
    ...(plan.apiAccess ? [`API com até ${plan.maxApiKeys} ${plan.maxApiKeys === 1 ? 'chave' : 'chaves'}`] : []),
  ];
}
