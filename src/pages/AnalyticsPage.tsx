import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Breakdowns } from '@/components/analytics/Breakdowns';
import { ClicksChart } from '@/components/analytics/ClicksChart';
import { PeriodNote } from '@/components/analytics/PeriodNote';
import { PeriodPicker } from '@/components/analytics/PeriodPicker';
import { StatStrip } from '@/components/analytics/StatStrip';
import { TopLinks } from '@/components/analytics/TopLinks';
import { EmptyState } from '@/components/EmptyState';
import { PageHeader } from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { getApiErrorMessage } from '@/services/api';
import { analyticsService } from '@/services/analytics.service';
import { formatNumber } from '@/utils/format';
import { presetPeriod } from '@/utils/period';

export default function AnalyticsPage() {
  const [period, setPeriod] = useState(() => presetPeriod('30d'));
  const query = useQuery({
    queryKey: ['analytics', 'overview', period.from, period.to],
    queryFn: () => analyticsService.overview({ from: period.from, to: period.to }),
    placeholderData: keepPreviousData,
  });
  const data = query.data;

  return (
    <div className="space-y-8">
      <PageHeader title="Estatísticas" description="Todos os seus links somados." />

      <div className="space-y-2">
        <PeriodPicker value={period} onChange={setPeriod} />
        <PeriodNote requested={period} served={data?.period} />
      </div>

      {query.isError ? (
        <EmptyState
          title="Não foi possível carregar as estatísticas"
          description={getApiErrorMessage(query.error)}
          action={<Button variant="outline" onClick={() => query.refetch()}>Tentar de novo</Button>}
        />
      ) : !data ? (
        <div className="space-y-6" aria-busy="true">
          <Skeleton className="h-16 w-full max-w-lg" />
          <Skeleton className="h-64 w-full" />
        </div>
      ) : (
        <div className={query.isFetching ? 'opacity-70 transition-opacity' : 'transition-opacity'}>
          <StatStrip
            stats={[
              { label: 'Cliques', value: formatNumber(data.totalClicks) },
              { label: 'Visitantes únicos', value: formatNumber(data.uniqueVisitors), hint: 'Contados por dia' },
              {
                label: 'Média por dia',
                value: formatNumber(Math.round(data.totalClicks / Math.max(1, data.period.days))),
              },
              { label: 'Links', value: formatNumber(data.totalLinks) },
            ]}
          />

          <section className="mt-8 rounded-xl border bg-card p-4 sm:p-6">
            <h2 className="mb-4 font-display text-lg font-semibold">Cliques por dia</h2>
            <ClicksChart series={data.series} />
          </section>

          <div className="mt-10 grid gap-10 xl:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
            <section>
              <h2 className="font-display text-lg font-semibold">Mais clicados</h2>
              <TopLinks links={data.topLinks} />
            </section>
            <section>
              <h2 className="mb-4 font-display text-lg font-semibold">De onde vieram</h2>
              <Breakdowns summary={data} className="xl:grid-cols-2" />
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
