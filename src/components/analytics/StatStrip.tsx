import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

export interface Stat {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
}

/** Números lado a lado, separados por fios (sem um cartão por número). */
export function StatStrip({ stats, className }: { stats: Stat[]; className?: string }) {
  return (
    <dl
      className={cn(
        'grid grid-cols-2 gap-y-5 sm:flex sm:flex-wrap sm:divide-x sm:gap-y-4',
        className,
      )}
    >
      {stats.map((s) => (
        <div key={s.label} className="min-w-0 pr-6 sm:px-6 sm:first:pl-0">
          <dt className="text-sm text-muted-foreground">{s.label}</dt>
          <dd className="mt-1 font-display text-[1.75rem] font-semibold leading-none tracking-[-0.02em] tabular-nums">
            {s.value}
          </dd>
          {s.hint && <dd className="mt-1.5 text-xs text-muted-foreground">{s.hint}</dd>}
        </div>
      ))}
    </dl>
  );
}
