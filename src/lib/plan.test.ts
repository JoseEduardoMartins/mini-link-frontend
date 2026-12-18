import type { Plan } from '@/types';
import { planFeatures, usageLabel } from './plan';

const usage = { linksThisMonth: 12, maxLinksPerMonth: 30, apiKeys: 0, maxApiKeys: 0, resetsAt: '' };

describe('plan', () => {
  it('usageLabel com e sem teto', () => {
    expect(usageLabel(usage)).toBe('12 de 30 links criados este mês');
    expect(usageLabel({ ...usage, maxLinksPerMonth: null, linksThisMonth: 1 })).toBe('1 link criado este mês');
  });

  it('planFeatures lista só o que o plano tem', () => {
    const free: Plan = {
      code: 'free', name: 'Grátis', description: null, priceCents: 0, maxLinksPerMonth: 30,
      customCodes: false, apiAccess: false, maxApiKeys: 0, analyticsDays: 30,
    };
    expect(planFeatures(free)).not.toContain('Endereço personalizado');
    expect(planFeatures({ ...free, customCodes: true, apiAccess: true, maxApiKeys: 2, maxLinksPerMonth: null }))
      .toEqual(expect.arrayContaining(['Links ilimitados', 'Endereço personalizado', 'API com até 2 chaves']));
  });
});
