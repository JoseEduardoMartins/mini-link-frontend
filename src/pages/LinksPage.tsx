import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link2, Plus, Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { toast } from 'sonner';
import { useConfirm } from '@/components/ConfirmDialog';
import { EmptyState } from '@/components/EmptyState';
import { LinkFormDialog } from '@/components/links/LinkFormDialog';
import { LinkRow } from '@/components/links/LinkRow';
import { QrCodeDialog } from '@/components/links/QrCodeDialog';
import { PageHeader } from '@/components/PageHeader';
import { Pagination } from '@/components/Pagination';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SelectNative } from '@/components/ui/select-native';
import { Skeleton } from '@/components/ui/skeleton';
import { useCopy } from '@/hooks/useCopy';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { usePlan } from '@/hooks/usePlan';
import { pendingUrl } from '@/lib/pending-url';
import { getApiErrorMessage } from '@/services/api';
import { linkService } from '@/services/link.service';
import type { LinkListSort, LinkListStatus, ShortLink } from '@/types';
import { prettyUrl } from '@/utils/format';

const PAGE_SIZE = 20;

export default function LinksPage() {
  const queryClient = useQueryClient();
  const confirm = useConfirm();
  const { copy, copied } = useCopy();
  const plan = usePlan();

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<LinkListStatus | ''>('');
  const [campaign, setCampaign] = useState('');
  const [sort, setSort] = useState<LinkListSort>('createdAt');
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebouncedValue(search.trim(), 300);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<ShortLink | null>(null);
  const [initialUrl, setInitialUrl] = useState<string | undefined>();
  const [qrLink, setQrLink] = useState<ShortLink | null>(null);

  // Link colado na landing antes de entrar: abre o formulário já preenchido.
  useEffect(() => {
    const url = pendingUrl.take();
    if (url) {
      setInitialUrl(url);
      setFormOpen(true);
    }
  }, []);

  useEffect(() => setPage(1), [debouncedSearch, status, campaign, sort]);

  const params = { page, limit: PAGE_SIZE, search: debouncedSearch, status: status || undefined, campaign: campaign || undefined, sort };
  const query = useQuery({
    queryKey: ['links', params],
    queryFn: () => linkService.list(params),
    placeholderData: keepPreviousData,
  });

  // Campanhas dos links (utm_campaign); o filtro só aparece quando existe alguma.
  const campaigns = useQuery({ queryKey: ['links', 'campaigns'], queryFn: linkService.campaigns });
  const campaignOptions = campaigns.data ?? [];

  const remove = useMutation({
    mutationFn: (link: ShortLink) => linkService.remove(link.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['links'] });
      toast.success('Link excluído.');
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const openCreate = () => {
    setEditing(null);
    setInitialUrl(undefined);
    setFormOpen(true);
  };

  const onDelete = async (link: ShortLink) => {
    const ok = await confirm({
      title: 'Excluir link?',
      description: `${prettyUrl(link.shortUrl)} para de funcionar e as estatísticas somem. O endereço não poderá ser usado de novo.`,
      confirmLabel: 'Excluir link',
      destructive: true,
    });
    if (ok) remove.mutate(link);
  };

  const filtered = !!debouncedSearch || !!status || !!campaign;
  const data = query.data;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Links"
        description={plan.usageLabel}
        action={
          <Button onClick={openCreate}>
            <Plus /> Novo link
          </Button>
        }
      />

      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        <div className="relative flex-1 sm:min-w-[12rem]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Buscar por nome, código ou destino"
            aria-label="Buscar links"
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <SelectNative aria-label="Filtrar por situação" value={status} onChange={(e) => setStatus(e.target.value as LinkListStatus | '')} className="sm:w-32">
          <option value="">Todos</option>
          <option value="active">Ativos</option>
          <option value="expired">Expirados</option>
          <option value="blocked">Bloqueados</option>
        </SelectNative>
        {(campaignOptions.length > 0 || campaign) && (
          <SelectNative aria-label="Filtrar por campanha" value={campaign} onChange={(e) => setCampaign(e.target.value)} className="sm:w-44">
            <option value="">Campanhas</option>
            {campaign && !campaignOptions.some((c) => c.campaign === campaign) && <option value={campaign}>{campaign}</option>}
            {campaignOptions.map((c) => (
              <option key={c.campaign} value={c.campaign}>
                {c.campaign} ({c.links})
              </option>
            ))}
          </SelectNative>
        )}
        <SelectNative aria-label="Ordenar" value={sort} onChange={(e) => setSort(e.target.value as LinkListSort)} className="sm:w-48">
          <option value="createdAt">Mais recentes</option>
          <option value="clickCount">Mais clicados</option>
          <option value="lastClickedAt">Clicados por último</option>
        </SelectNative>
      </div>

      <div className="rounded-xl border bg-card">
        {query.isLoading ? (
          <ul className="divide-y" aria-busy="true">
            {Array.from({ length: 5 }, (_, i) => (
              <li key={i} className="flex items-center gap-6 px-5 py-5">
                <Skeleton className="h-10 flex-1" />
                <Skeleton className="h-6 w-48" />
                <Skeleton className="h-6 w-16" />
              </li>
            ))}
          </ul>
        ) : query.isError ? (
          <EmptyState
            title="Não foi possível carregar os links"
            description={getApiErrorMessage(query.error)}
            action={<Button variant="outline" onClick={() => query.refetch()}>Tentar de novo</Button>}
          />
        ) : !data?.data.length ? (
          filtered ? (
            <EmptyState icon={Search} title="Nenhum link encontrado" description="Tente outra busca ou outro filtro." />
          ) : (
            <EmptyState
              icon={Link2}
              title="Seu primeiro link curto começa aqui"
              description="Cole um endereço longo e receba um link curto, pronto para compartilhar."
              action={<Button onClick={openCreate}><Plus /> Novo link</Button>}
            />
          )
        ) : (
          <>
            <ul className="divide-y">
              {data.data.map((link) => (
                <LinkRow
                  key={link.id}
                  link={link}
                  copied={copied === link.shortUrl}
                  onCopy={() => copy(link.shortUrl)}
                  onQr={() => setQrLink(link)}
                  onEdit={() => {
                    setEditing(link);
                    setFormOpen(true);
                  }}
                  onDelete={() => onDelete(link)}
                  renderTitle={(title) => (
                    <RouterLink to={`/dashboard/links/${link.id}`} className="hover:underline hover:underline-offset-4">
                      {title}
                    </RouterLink>
                  )}
                />
              ))}
            </ul>
            <Pagination page={page} pageSize={PAGE_SIZE} total={data.total} onPageChange={setPage} />
          </>
        )}
      </div>

      <LinkFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        link={editing}
        initialUrl={initialUrl}
        canUseCustomCode={plan.plan?.customCodes}
        onCreated={(link) => {
          toast.success(`Pronto: ${prettyUrl(link.shortUrl)}`, {
            action: { label: 'Copiar', onClick: () => copy(link.shortUrl) },
          });
        }}
      />
      <QrCodeDialog link={qrLink} onOpenChange={(open) => !open && setQrLink(null)} />
    </div>
  );
}
