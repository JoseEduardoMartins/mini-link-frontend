import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { usageLabel } from '@/lib/plan';
import { planService } from '@/services/plan.service';

/** Plano e uso do mês do usuário logado (some no logout). */
export function usePlan() {
  const { isAuthenticated } = useAuth();
  const query = useQuery({
    queryKey: ['subscription', 'me'],
    queryFn: planService.mine,
    enabled: isAuthenticated,
    staleTime: 60_000,
  });
  const info = query.data;
  return {
    plan: info?.plan,
    usage: info?.usage,
    usageLabel: info ? usageLabel(info.usage) : undefined,
    isLoading: query.isLoading,
    error: query.error,
  };
}
