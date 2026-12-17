import { useQuery } from '@tanstack/react-query';
import { Check, Minus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { planService } from '@/services/plan.service';
import type { Plan } from '@/types';
import { cn } from '@/utils/cn';
import { formatMoney, formatNumber } from '@/utils/format';

const ROWS: { label: string; value: (_p: Plan) => string | boolean }[] = [
  {
    label: 'Links por mês',
    value: (p) => (p.maxLinksPerMonth === null ? 'Ilimitados' : formatNumber(p.maxLinksPerMonth)),
  },
  { label: 'Histórico de estatísticas', value: (p) => `${p.analyticsDays} dias` },
  { label: 'QR Code', value: () => true },
  { label: 'Endereço personalizado', value: (p) => p.customCodes },
  { label: 'API', value: (p) => (p.apiAccess ? `${p.maxApiKeys} ${p.maxApiKeys === 1 ? 'chave' : 'chaves'}` : false) },
];

function Cell({ value }: { value: string | boolean }) {
  if (value === true) return <Check className="h-4 w-4 text-success" aria-label="Incluso" />;
  if (value === false) return <Minus className="h-4 w-4 text-muted-foreground/60" aria-label="Não incluso" />;
  return <span>{value}</span>;
}

/** Planos vindos da API: colunas lado a lado, as mesmas linhas em cada uma. */
export function PlansSection() {
  const { data: plans } = useQuery({ queryKey: ['plans'], queryFn: planService.list, staleTime: 5 * 60_000 });
  if (!plans?.length) return null;

  return (
    <section id="planos" className="mx-auto max-w-6xl px-6 py-20">
      <h2 className="font-display text-3xl font-semibold tracking-[-0.03em]">Planos</h2>
      <p className="mt-3 max-w-xl text-lg text-muted-foreground">
        Comece de graça. Mude quando seus links precisarem de mais.
      </p>

      <div className="mt-10 grid gap-y-10 md:grid-cols-3 md:divide-x">
        {plans.map((plan) => {
          const featured = plan.code === 'pro';
          return (
            <div key={plan.code} className="flex flex-col md:px-8 md:first:pl-0 md:last:pr-0">
              <h3 className={cn('font-display text-xl font-semibold', featured && 'text-primary')}>{plan.name}</h3>
              <p className="mt-3 flex items-baseline gap-1.5">
                <span className="font-display text-4xl font-semibold tracking-[-0.03em] tabular-nums">
                  {plan.priceCents === 0 ? 'R$ 0' : formatMoney(plan.priceCents).replace(',00', '')}
                </span>
                <span className="text-sm text-muted-foreground">por mês</span>
              </p>
              {plan.description && <p className="mt-3 min-h-[3rem] text-sm text-muted-foreground">{plan.description}</p>}
              <dl className="mt-6 divide-y border-y text-sm">
                {ROWS.map((row) => (
                  <div key={row.label} className="flex items-center justify-between gap-4 py-2.5">
                    <dt className="text-muted-foreground">{row.label}</dt>
                    <dd className="text-right font-medium">
                      <Cell value={row.value(plan)} />
                    </dd>
                  </div>
                ))}
              </dl>
              <Button asChild variant={featured ? 'default' : 'outline'} className="mt-6">
                <Link to="/register">{plan.priceCents === 0 ? 'Criar conta grátis' : 'Criar conta'}</Link>
              </Button>
            </div>
          );
        })}
      </div>
      <p className="mt-8 text-sm text-muted-foreground">
        Toda conta começa no plano Grátis. Por enquanto, os planos pagos são ativados pelo suporte.
      </p>
    </section>
  );
}
