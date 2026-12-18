import { HelpCircle, Monitor, Smartphone, Tablet } from 'lucide-react';
import type { AnalyticsSummary } from '@/types';
import { cn } from '@/utils/cn';
import { countryFlag, countryName, deviceLabel } from '@/utils/format';
import { BreakdownList } from './BreakdownList';

const DEVICE_ICON: Record<string, typeof Monitor> = { desktop: Monitor, mobile: Smartphone, tablet: Tablet };

const unknown = (key: string | null) => key ?? 'Não identificado';

/** De onde vieram os cliques: país, aparelho, navegador, sistema e site de origem. */
export function Breakdowns({ summary, className }: { summary: AnalyticsSummary; className?: string }) {
  const total = summary.totalClicks;
  return (
    <div className={cn('grid gap-x-10 gap-y-8 md:grid-cols-2 xl:grid-cols-3', className)}>
      <BreakdownList
        title="Países"
        items={summary.countries}
        total={total}
        label={countryName}
        icon={(key) => <span aria-hidden="true">{countryFlag(key)}</span>}
      />
      <BreakdownList
        title="Origem"
        items={summary.referrers}
        total={total}
        label={(key) => key ?? 'Acesso direto ou app'}
      />
      <BreakdownList
        title="Aparelhos"
        items={summary.devices}
        total={total}
        label={deviceLabel}
        icon={(key) => {
          const Icon = (key && DEVICE_ICON[key]) || HelpCircle;
          return <Icon className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />;
        }}
      />
      <BreakdownList title="Navegadores" items={summary.browsers} total={total} label={unknown} />
      <BreakdownList title="Sistemas" items={summary.os} total={total} label={unknown} />
    </div>
  );
}
