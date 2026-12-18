/**
 * Plano do usuário. Na fundação ainda não há planos: deixa tudo liberado e o
 * backend decide (o hook ganha os dados reais junto com os planos).
 */
export function usePlan(): {
  plan: { customCodes: boolean; apiAccess: boolean } | undefined;
  usageLabel: string | undefined;
} {
  return { plan: undefined, usageLabel: undefined };
}
