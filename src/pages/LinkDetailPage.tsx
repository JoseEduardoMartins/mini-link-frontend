import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Check, Copy, ExternalLink, Pencil, QrCode, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { Breakdowns } from '@/components/analytics/Breakdowns';
import { ClickHistory } from '@/components/analytics/ClickHistory';
import { ClicksChart } from '@/components/analytics/ClicksChart';
import { PeriodNote } from '@/components/analytics/PeriodNote';
import { PeriodPicker } from '@/components/analytics/PeriodPicker';
import { StatStrip } from '@/components/analytics/StatStrip';
import { useConfirm } from '@/components/ConfirmDialog';
import { EmptyState } from '@/components/EmptyState';
import { LinkFormDialog } from '@/components/links/LinkFormDialog';
import { QrCodeDialog } from '@/components/links/QrCodeDialog';
import { ShortUrl } from '@/components/links/ShortUrl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useCopy } from '@/hooks/useCopy';
import { usePlan } from '@/hooks/usePlan';
import { apiStatus, getApiErrorMessage } from '@/services/api';
import { analyticsService } from '@/services/analytics.service';
import { linkService } from '@/services/link.service';
import { formatDate, formatDateTime, formatNumber, formatRelative, prettyUrl } from '@/utils/format';
import { LINK_STATE_LABEL, linkState } from '@/utils/link-status';
import { presetPeriod } from '@/utils/period';

const STATE_VARIANT = { active: 'success', expired: 'warning', blocked: 'destructive' } as const;

export default function LinkDetailPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const confirm = useConfirm();
  const plan = usePlan();
  const { copy, copied } = useCopy();
  const [period, setPeriod] = useState(() => presetPeriod('30d'));
  const [editing, setEditing] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);

  const query = useQuery({
    queryKey: ['links', id, 'analytics', period.from, period.to],
    queryFn: () => analyticsService.forLink(id, { from: period.from, to: period.to }),
    placeholderData: keepPreviousData,
  });

  const remove = useMutation({
    mutationFn: () => linkService.remove(id),
    onSuccess: () => {
      // Menos as deste link: a página ainda está montada e buscaria algo que já não existe (404).
      queryClient.invalidateQueries({ queryKey: ['links'], predicate: (q) => q.queryKey[1] !== id });
      toast.success('Link excluído.');
      navigate('/dashboard/links', { replace: true });
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const back = (
    <Link to="/dashboard/links" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
      <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Links
    </Link>
  );

  if (query.isError && !query.data) {
    const notFound = apiStatus(query.error) === 404;
    return (
      <div className="space-y-6">
        {back}
        <EmptyState
          title={notFound ? 'Link não encontrado' : 'Não foi possível carregar o link'}
          description={notFound ? 'Ele pode ter sido excluído.' : getApiErrorMessage(query.error)}
          action={
            notFound ? (
              <Button asChild variant="outline"><Link to="/dashboard/links">Voltar para os links</Link></Button>
            ) : (
              <Button variant="outline" onClick={() => query.refetch()}>Tentar de novo</Button>
            )
          }
        />
      </div>
    );
  }

  const data = query.data;
  if (!data) {
    return (
      <div className="space-y-6" aria-busy="true">
        {back}
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-6 w-1/2" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  const link = data.link;
  const state = linkState(link);
  const onDelete = async () => {
    const ok = await confirm({
      title: 'Excluir link?',
      description: `${prettyUrl(link.shortUrl)} para de funcionar e as estatísticas somem. O endereço não poderá ser usado de novo.`,
      confirmLabel: 'Excluir link',
      destructive: true,
    });
    if (ok) remove.mutate();
  };

  return (
    <div className="space-y-8">
      <header className="space-y-4">
        {back}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="min-w-0 truncate font-display text-[1.75rem] font-semibold leading-tight tracking-[-0.02em]">
                {link.title || prettyUrl(link.originalUrl)}
              </h1>
              {state !== 'active' && <Badge variant={STATE_VARIANT[state]}>{LINK_STATE_LABEL[state]}</Badge>}
            </div>
            <div className="flex min-w-0 items-center gap-1">
              <a href={link.shortUrl} target="_blank" rel="noreferrer noopener" className="min-w-0 text-lg hover:underline hover:underline-offset-4">
                <ShortUrl url={link.shortUrl} highlight className="max-w-full" />
              </a>
              <Button variant="ghost" size="icon" className="shrink-0" aria-label="Copiar link curto" onClick={() => copy(link.shortUrl)}>
                {copied === link.shortUrl ? <Check className="text-success" /> : <Copy />}
              </Button>
            </div>
            <a
              href={link.originalUrl}
              target="_blank"
              rel="noreferrer noopener"
              title={link.originalUrl}
              className="flex min-w-0 items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
            >
              <span className="shrink-0">Leva para</span>
              <span className="truncate font-mono">{prettyUrl(link.originalUrl)}</span>
              <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
            </a>
            <p className="text-sm text-muted-foreground">
              Criado em {formatDate(link.createdAt)}
              {link.expiresAt && (
                <>
                  {state === 'expired' ? ', expirou em ' : ', expira em '}
                  {formatDateTime(link.expiresAt)}
                </>
              )}
              {link.status === 'blocked' && link.blockedReason && <>. Bloqueado: {link.blockedReason}</>}
            </p>
          </div>
          <div className="flex shrink-0 gap-2">
            <Button variant="outline" onClick={() => setQrOpen(true)}>
              <QrCode /> QR Code
            </Button>
            <Button variant="outline" onClick={() => setEditing(true)}>
              <Pencil /> Editar
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Excluir link"
              title="Excluir"
              className="hover:bg-destructive/10 hover:text-destructive"
              onClick={onDelete}
            >
              <Trash2 />
            </Button>
          </div>
        </div>
      </header>

      <div className="space-y-2">
        <PeriodPicker value={period} onChange={setPeriod} />
        <PeriodNote requested={period} served={data.period} />
      </div>

      <div className={query.isFetching ? 'space-y-8 opacity-70 transition-opacity' : 'space-y-8 transition-opacity'}>
        <StatStrip
          stats={[
            { label: 'Cliques no período', value: formatNumber(data.totalClicks) },
            { label: 'Visitantes únicos', value: formatNumber(data.uniqueVisitors), hint: 'Contados por dia' },
            { label: 'Desde a criação', value: formatNumber(link.clickCount) },
            { label: 'Último clique', value: <span className="text-xl">{formatRelative(link.lastClickedAt)}</span> },
          ]}
        />

        <section className="rounded-xl border bg-card p-4 sm:p-6">
          <h2 className="mb-4 font-display text-lg font-semibold">Cliques por dia</h2>
          <ClicksChart series={data.series} />
        </section>

        <section>
          <h2 className="mb-4 font-display text-lg font-semibold">De onde vieram</h2>
          <Breakdowns summary={data} />
        </section>
      </div>

      <section>
        <h2 className="mb-1 font-display text-lg font-semibold">Acessos</h2>
        <p className="mb-4 text-sm text-muted-foreground">
          Cada abertura do link, da mais recente. Guardamos só país, aparelho e site de origem, nunca o IP.
        </p>
        <ClickHistory linkId={link.id} />
      </section>

      <LinkFormDialog
        open={editing}
        onOpenChange={setEditing}
        link={link}
        canUseCustomCode={plan.plan?.customCodes}
      />
      <QrCodeDialog link={qrOpen ? link : null} onOpenChange={setQrOpen} />
    </div>
  );
}
