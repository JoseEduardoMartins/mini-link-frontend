import { useQuery } from '@tanstack/react-query';
import { Link2, Plus } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ClicksChart } from '@/components/analytics/ClicksChart';
import { StatStrip } from '@/components/analytics/StatStrip';
import { TopLinks } from '@/components/analytics/TopLinks';
import { EmptyState } from '@/components/EmptyState';
import { PageHeader } from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/contexts/AuthContext';
import { usePlan } from '@/hooks/usePlan';
import { pendingUrl } from '@/lib/pending-url';
import { getApiErrorMessage } from '@/services/api';
import { analyticsService } from '@/services/analytics.service';
import { formatNumber } from '@/utils/format';
import { presetPeriod } from '@/utils/period';

/** Campo rápido: cola o endereço e cai no formulário de novo link já preenchido. */
function QuickShorten() {
  const navigate = useNavigate();
  const [url, setUrl] = useState('');
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (url.trim()) pendingUrl.set(url.trim());
    navigate('/dashboard/links');
  };
  return (
    <form onSubmit={submit} className="flex flex-col gap-2 sm:flex-row">
      <Input
        type="url"
        inputMode="url"
        placeholder="Cole um endereço longo para encurtar"
        aria-label="Endereço para encurtar"
        className="h-11 font-mono text-sm sm:flex-1"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
      />
      <Button type="submit" className="h-11">
        <Plus /> Encurtar
      </Button>
    </form>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const plan = usePlan();
  const [period] = useState(() => presetPeriod('30d'));
  const query = useQuery({
    queryKey: ['analytics', 'overview', period.from, period.to],
    queryFn: () => analyticsService.overview({ from: period.from, to: period.to }),
  });
  const data = query.data;
  const firstName = user?.name.split(' ')[0] ?? '';

  return (
    <div className="space-y-8">
      <PageHeader title={`Olá, ${firstName}`} description={plan.usageLabel ?? 'Seus links e como eles estão indo.'} />

      <QuickShorten />

      {query.isError ? (
        <EmptyState
          title="Não foi possível carregar o painel"
          description={getApiErrorMessage(query.error)}
          action={<Button variant="outline" onClick={() => query.refetch()}>Tentar de novo</Button>}
        />
      ) : !data ? (
        <div className="space-y-6" aria-busy="true">
          <Skeleton className="h-16 w-full max-w-lg" />
          <Skeleton className="h-64 w-full" />
        </div>
      ) : data.totalLinks === 0 ? (
        <EmptyState
          icon={Link2}
          title="Nenhum link por aqui ainda"
          description="Cole um endereço acima. Os cliques de cada link curto aparecem neste painel."
        />
      ) : (
        <>
          <StatStrip
            stats={[
              { label: 'Cliques em 30 dias', value: formatNumber(data.totalClicks) },
              { label: 'Visitantes únicos', value: formatNumber(data.uniqueVisitors) },
              { label: 'Links', value: formatNumber(data.totalLinks) },
            ]}
          />

          <div className="grid gap-10 xl:grid-cols-[minmax(0,1fr)_20rem]">
            <section className="min-w-0 rounded-xl border bg-card p-4 sm:p-6">
              <div className="mb-4 flex items-baseline justify-between gap-4">
                <h2 className="font-display text-lg font-semibold">Cliques nos últimos 30 dias</h2>
                <Link to="/dashboard/analytics" className="text-sm text-primary underline-offset-4 hover:underline">
                  Ver estatísticas
                </Link>
              </div>
              <ClicksChart series={data.series} height={240} />
            </section>
            <section>
              <h2 className="font-display text-lg font-semibold">Mais clicados</h2>
              <TopLinks links={data.topLinks} />
            </section>
          </div>
        </>
      )}
    </div>
  );
}
