import type { ReactNode } from 'react';
import type { BreakdownItem } from '@/types';
import { formatNumber } from '@/utils/format';

interface BreakdownListProps {
  title: string;
  items: BreakdownItem[];
  /** Total do período: a porcentagem é sobre ele, não só sobre os itens listados. */
  total: number;
  label: (_key: string | null) => ReactNode;
  icon?: (_key: string | null) => ReactNode;
  emptyLabel?: string;
}

const percent = new Intl.NumberFormat('pt-BR', { style: 'percent', maximumFractionDigits: 0 });

/**
 * Ranking com barra proporcional (um tom só). A barra mede contra o maior item,
 * para as diferenças aparecerem; o texto traz o número e a fatia do total.
 */
export function BreakdownList({ title, items, total, label, icon, emptyLabel = 'Sem dados no período.' }: BreakdownListProps) {
  const max = Math.max(1, ...items.map((i) => i.clicks));

  return (
    <section className="min-w-0">
      <h3 className="mb-3 text-sm font-medium">{title}</h3>
      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">{emptyLabel}</p>
      ) : (
        <ul className="space-y-2.5">
          {items.map((item) => {
            const share = total > 0 ? item.clicks / total : 0;
            return (
              <li
                key={item.key ?? '∅'}
                className="group rounded-md"
                title={`${formatNumber(item.clicks)} ${item.clicks === 1 ? 'clique' : 'cliques'} (${percent.format(share)})`}
              >
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="flex min-w-0 items-center gap-2">
                    {icon?.(item.key)}
                    <span className="truncate">{label(item.key)}</span>
                  </span>
                  <span className="shrink-0 tabular-nums">
                    {formatNumber(item.clicks)}
                    <span className="ml-1.5 inline-block w-9 text-right text-xs text-muted-foreground">
                      {percent.format(share)}
                    </span>
                  </span>
                </div>
                <div className="mt-1 h-1.5 rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary/80 transition-colors group-hover:bg-primary"
                    style={{ width: `${Math.max(2, (item.clicks / max) * 100)}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
