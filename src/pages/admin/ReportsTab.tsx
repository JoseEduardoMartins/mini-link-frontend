import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Flag } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { useConfirm } from '@/components/ConfirmDialog';
import { EmptyState } from '@/components/EmptyState';
import { ShortUrl } from '@/components/links/ShortUrl';
import { Pagination } from '@/components/Pagination';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { SelectNative } from '@/components/ui/select-native';
import { Skeleton } from '@/components/ui/skeleton';
import { ABUSE_REASON_LABEL, ABUSE_STATUS_LABEL } from '@/lib/abuse';
import { getApiErrorMessage } from '@/services/api';
import { adminService } from '@/services/admin.service';
import type { AbuseReport, AbuseStatus } from '@/types';
import { formatDateTime, prettyUrl } from '@/utils/format';

const PAGE_SIZE = 20;

type Decision = 'block' | 'resolve' | 'dismiss';

export function ReportsTab() {
  const queryClient = useQueryClient();
  const confirm = useConfirm();
  const [status, setStatus] = useState<AbuseStatus | ''>('open');
  const [page, setPage] = useState(1);
  useEffect(() => setPage(1), [status]);

  const params = { page, limit: PAGE_SIZE, status: status || undefined };
  const query = useQuery({
    queryKey: ['admin', 'reports', params],
    queryFn: () => adminService.reports(params),
    placeholderData: keepPreviousData,
  });

  const decide = useMutation({
    mutationFn: ({ report, decision }: { report: AbuseReport; decision: Decision }) =>
      adminService.resolveReport(report.id, {
        status: decision === 'dismiss' ? 'dismissed' : 'resolved',
        blockLink: decision === 'block',
        note: decision === 'block' ? `Denúncia procedente: ${ABUSE_REASON_LABEL[report.reason].toLowerCase()}` : null,
      }),
    onSuccess: async (_, { decision }) => {
      // Antes do aviso: a denúncia já saiu da lista e os botões ficam travados até lá.
      await queryClient.invalidateQueries({ queryKey: ['admin'] });
      toast.success(decision === 'block' ? 'Link bloqueado e denúncia resolvida.' : decision === 'dismiss' ? 'Denúncia descartada.' : 'Denúncia resolvida.');
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const onBlock = async (report: AbuseReport) => {
    const ok = await confirm({
      title: 'Bloquear o link e resolver?',
      description: `${report.url ? prettyUrl(report.url.shortUrl) : 'O link'} deixa de abrir para todo mundo.`,
      confirmLabel: 'Bloquear link',
      destructive: true,
    });
    if (ok) decide.mutate({ report, decision: 'block' });
  };

  const data = query.data;
  return (
    <div className="space-y-4">
      <SelectNative aria-label="Filtrar denúncias" className="sm:w-48" value={status} onChange={(e) => setStatus(e.target.value as AbuseStatus | '')}>
        <option value="open">Abertas</option>
        <option value="resolved">Resolvidas</option>
        <option value="dismissed">Descartadas</option>
        <option value="">Todas</option>
      </SelectNative>

      {query.isLoading ? (
        <Skeleton className="h-40 w-full" />
      ) : query.isError ? (
        <EmptyState title="Não foi possível carregar" description={getApiErrorMessage(query.error)} />
      ) : !data?.data.length ? (
        <EmptyState icon={Flag} title={status === 'open' ? 'Nenhuma denúncia aberta' : 'Nenhuma denúncia aqui'} description="Denúncias feitas pelo público aparecem nesta lista." />
      ) : (
        <div className="rounded-xl border bg-card">
          <ul className="divide-y">
            {data.data.map((r) => (
              <li key={r.id} className="grid gap-3 p-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-start md:gap-6 md:px-5">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium">{ABUSE_REASON_LABEL[r.reason]}</span>
                    {r.status !== 'open' && <Badge variant="secondary">{ABUSE_STATUS_LABEL[r.status]}</Badge>}
                    {r.url?.status === 'blocked' && <Badge variant="destructive">Link bloqueado</Badge>}
                  </div>
                  {r.url && (
                    <p className="flex min-w-0 flex-wrap items-center gap-x-2 text-sm">
                      <ShortUrl url={r.url.shortUrl} className="min-w-0" />
                      <span className="text-muted-foreground">leva para</span>
                      <a href={r.url.originalUrl} target="_blank" rel="noreferrer noopener nofollow" className="min-w-0 truncate font-mono text-muted-foreground hover:text-foreground">
                        {prettyUrl(r.url.originalUrl)}
                      </a>
                    </p>
                  )}
                  {r.details && <p className="whitespace-pre-line text-sm">{r.details}</p>}
                  <p className="text-xs text-muted-foreground">
                    {formatDateTime(r.createdAt)}
                    {r.reporterEmail && <>, por {r.reporterEmail}</>}
                    {r.resolutionNote && <>. {r.resolutionNote}</>}
                  </p>
                </div>
                {r.status === 'open' && (
                  <div className="flex flex-wrap gap-2 md:justify-end">
                    {r.url?.status !== 'blocked' && (
                      <Button size="sm" variant="destructive" disabled={decide.isPending} onClick={() => onBlock(r)}>
                        Bloquear link
                      </Button>
                    )}
                    <Button size="sm" variant="outline" disabled={decide.isPending} onClick={() => decide.mutate({ report: r, decision: r.url?.status === 'blocked' ? 'resolve' : 'dismiss' })}>
                      {r.url?.status === 'blocked' ? 'Marcar resolvida' : 'Descartar'}
                    </Button>
                  </div>
                )}
              </li>
            ))}
          </ul>
          <Pagination page={page} pageSize={PAGE_SIZE} total={data.total} onPageChange={setPage} />
        </div>
      )}
    </div>
  );
}
