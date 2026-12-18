import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { TooltipProps } from 'recharts';
import { formatCompact, formatNumber } from '@/utils/format';
import { longDay, shortDay } from '@/utils/period';

interface ClicksChartProps {
  series: { date: string; clicks: number }[];
  height?: number;
}

function ChartTooltip({ active, payload }: TooltipProps<number, string>) {
  if (!active || !payload?.length) return null;
  const point = payload[0].payload as { date: string; clicks: number };
  return (
    <div className="rounded-lg border bg-popover px-3 py-2 text-sm shadow-md">
      <p className="text-muted-foreground">{longDay(point.date)}</p>
      <p className="font-medium tabular-nums">
        {formatNumber(point.clicks)} {point.clicks === 1 ? 'clique' : 'cliques'}
      </p>
    </div>
  );
}

/**
 * Cliques por dia: uma série só, na cor primária, com cursor e tooltip.
 * A tabela escondida dá o mesmo dado para leitor de tela.
 */
export function ClicksChart({ series, height = 260 }: ClicksChartProps) {
  const empty = series.every((p) => p.clicks === 0);

  return (
    <figure className="relative">
      <div aria-hidden="true" style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={series} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            <defs>
              <linearGradient id="clicks-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.22} />
                <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="hsl(var(--border))" />
            <XAxis
              dataKey="date"
              tickFormatter={shortDay}
              tickLine={false}
              axisLine={false}
              minTickGap={28}
              tickMargin={8}
              tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
            />
            <YAxis
              allowDecimals={false}
              tickFormatter={formatCompact}
              tickLine={false}
              axisLine={false}
              width={40}
              tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
            />
            <Tooltip
              content={<ChartTooltip />}
              cursor={{ stroke: 'hsl(var(--muted-foreground))', strokeWidth: 1, strokeDasharray: '3 3' }}
            />
            <Area
              type="monotone"
              dataKey="clicks"
              stroke="hsl(var(--primary))"
              strokeWidth={2}
              fill="url(#clicks-fill)"
              activeDot={{ r: 5, strokeWidth: 2, stroke: 'hsl(var(--card))', fill: 'hsl(var(--primary))' }}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      {empty && (
        <p className="absolute inset-x-0 top-1/2 -translate-y-1/2 text-center text-sm text-muted-foreground">
          <span className="bg-card px-2">Nenhum clique neste período.</span>
        </p>
      )}
      <table className="sr-only">
        <caption>Cliques por dia</caption>
        <thead>
          <tr>
            <th scope="col">Dia</th>
            <th scope="col">Cliques</th>
          </tr>
        </thead>
        <tbody>
          {series.map((p) => (
            <tr key={p.date}>
              <td>{longDay(p.date)}</td>
              <td>{p.clicks}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
