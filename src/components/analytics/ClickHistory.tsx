import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Bot } from 'lucide-react';
import { useState } from 'react';
import { Pagination } from '@/components/Pagination';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { getApiErrorMessage } from '@/services/api';
import { analyticsService } from '@/services/analytics.service';
import { countryFlag, countryName, deviceLabel, formatDateTime } from '@/utils/format';

const PAGE_SIZE = 20;

/** Últimos acessos do link, um por linha (robôs aparecem marcados). */
export function ClickHistory({ linkId }: { linkId: string }) {
  const [page, setPage] = useState(1);
  const query = useQuery({
    queryKey: ['links', linkId, 'clicks', page],
    queryFn: () => analyticsService.history(linkId, page, PAGE_SIZE),
    placeholderData: keepPreviousData,
  });

  if (query.isLoading) return <Skeleton className="h-48 w-full" />;
  if (query.isError) return <p className="text-sm text-destructive">{getApiErrorMessage(query.error)}</p>;
  const data = query.data;
  if (!data?.data.length) return <p className="text-sm text-muted-foreground">Ninguém abriu este link ainda.</p>;

  return (
    <div className="rounded-xl border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Quando</TableHead>
            <TableHead>Local</TableHead>
            <TableHead>Aparelho</TableHead>
            <TableHead className="hidden md:table-cell">Navegador e sistema</TableHead>
            <TableHead className="hidden sm:table-cell">Origem</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.data.map((click) => (
            <TableRow key={click.id} className={click.isBot ? 'text-muted-foreground' : undefined}>
              <TableCell className="whitespace-nowrap tabular-nums">
                {formatDateTime(click.clickedAt)}
                {click.isBot && (
                  <span className="ml-2 inline-flex items-center gap-1 text-xs" title="Robô: fica fora das estatísticas">
                    <Bot className="h-3.5 w-3.5" aria-hidden="true" /> robô
                  </span>
                )}
              </TableCell>
              <TableCell className="whitespace-nowrap">
                <span aria-hidden="true">{countryFlag(click.country)}</span>{' '}
                {countryName(click.country)}
                {click.region && <span className="text-muted-foreground">, {click.region}</span>}
              </TableCell>
              <TableCell>{deviceLabel(click.device)}</TableCell>
              <TableCell className="hidden md:table-cell">
                {[click.browser, click.os].filter(Boolean).join(' em ') || 'Não identificado'}
              </TableCell>
              <TableCell className="hidden sm:table-cell">{click.referrerHost ?? 'Acesso direto'}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Pagination page={page} pageSize={PAGE_SIZE} total={data.total} onPageChange={setPage} />
    </div>
  );
}
