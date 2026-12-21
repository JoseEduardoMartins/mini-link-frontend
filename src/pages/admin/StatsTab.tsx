import { useQuery } from '@tanstack/react-query';
import { BreakdownList } from '@/components/analytics/BreakdownList';
import { StatStrip } from '@/components/analytics/StatStrip';
import { Skeleton } from '@/components/ui/skeleton';
import { getApiErrorMessage } from '@/services/api';
import { adminService } from '@/services/admin.service';
import { formatNumber } from '@/utils/format';

const PLAN_NAME: Record<string, string> = { free: 'Grátis', pro: 'Pro', business: 'Business' };

const newIn30d = (n: number) => `${formatNumber(n)} ${n === 1 ? 'novo' : 'novos'} em 30 dias`;

export function StatsTab({ onOpenReports }: { onOpenReports: () => void }) {
  const query = useQuery({ queryKey: ['admin', 'stats'], queryFn: adminService.stats });
  if (query.isLoading) return <Skeleton className="h-40 w-full" />;
  if (query.isError || !query.data) return <p className="text-sm text-destructive">{getApiErrorMessage(query.error)}</p>;
  const s = query.data;

  return (
    <div className="space-y-10">
      {s.openReports > 0 && (
        <button
          type="button"
          onClick={onOpenReports}
          className="w-full rounded-lg border border-warning/40 bg-warning/10 px-4 py-3 text-left text-sm hover:bg-warning/15"
        >
          <span className="font-medium">
            {s.openReports} {s.openReports === 1 ? 'denúncia aberta' : 'denúncias abertas'}
          </span>{' '}
          esperando análise.
        </button>
      )}
      <StatStrip
        stats={[
          { label: 'Usuários', value: formatNumber(s.users), hint: newIn30d(s.newUsers30d) },
          { label: 'Ativos', value: formatNumber(s.activeUsers) },
          { label: 'Links', value: formatNumber(s.links), hint: newIn30d(s.newLinks30d) },
          { label: 'Bloqueados', value: formatNumber(s.blockedLinks) },
        ]}
      />
      <StatStrip
        stats={[
          { label: 'Cliques em 30 dias', value: formatNumber(s.clicks30d) },
          { label: 'Cliques desde o início', value: formatNumber(s.clicks) },
        ]}
      />
      <div className="max-w-md">
        <BreakdownList
          title="Usuários por plano"
          items={s.usersByPlan.map((p) => ({ key: p.planCode, clicks: p.users }))}
          total={s.users}
          label={(key) => (key ? (PLAN_NAME[key] ?? key) : '—')}
        />
      </div>
    </div>
  );
}
