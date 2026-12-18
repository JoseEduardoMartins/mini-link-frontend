import type { AnalyticsPeriod } from '@/types';
import type { PeriodValue } from '@/utils/period';
import { periodLabel } from '@/utils/period';

/** Avisa quando o plano cortou o começo do período pedido. */
export function PeriodNote({ requested, served }: { requested: PeriodValue; served?: AnalyticsPeriod }) {
  if (!served) return null;
  const clamped = served.from > requested.from;
  return (
    <p className="text-sm text-muted-foreground">
      {periodLabel(served.from, served.to)}
      {clamped ? <>. Seu plano mostra os cliques a partir de {periodLabel(served.from, served.from)}.</> : null}
    </p>
  );
}
