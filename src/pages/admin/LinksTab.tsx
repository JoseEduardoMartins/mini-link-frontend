import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { EmptyState } from '@/components/EmptyState';
import { ShortUrl } from '@/components/links/ShortUrl';
import { Pagination } from '@/components/Pagination';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SelectNative } from '@/components/ui/select-native';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { getApiErrorMessage } from '@/services/api';
import { adminService } from '@/services/admin.service';
import type { AdminLink, LinkListStatus } from '@/types';
import { formatNumber, prettyUrl } from '@/utils/format';
import { LINK_STATE_LABEL, linkState } from '@/utils/link-status';
import { BlockLinkDialog } from './BlockLinkDialog';

const PAGE_SIZE = 20;
const STATE_VARIANT = { active: 'success', expired: 'warning', blocked: 'destructive' } as const;

export function LinksTab() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<LinkListStatus | ''>('');
  const [page, setPage] = useState(1);
  const [blocking, setBlocking] = useState<AdminLink | null>(null);
  const debounced = useDebouncedValue(search.trim(), 300);
  useEffect(() => setPage(1), [debounced, status]);

  const params = { page, limit: PAGE_SIZE, search: debounced, status: status || undefined };
  const query = useQuery({
    queryKey: ['admin', 'links', params],
    queryFn: () => adminService.links(params),
    placeholderData: keepPreviousData,
  });
  // Esperado antes do aviso: a lista já mostra o resultado e os botões ficam travados até lá.
  const refresh = () => queryClient.invalidateQueries({ queryKey: ['admin'] });

  const block = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string | null }) => adminService.blockLink(id, reason),
    onSuccess: async () => {
      await refresh();
      setBlocking(null);
      toast.success('Link bloqueado.');
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });
  const unblock = useMutation({
    mutationFn: (id: string) => adminService.unblockLink(id),
    onSuccess: async () => {
      await refresh();
      toast.success('Link desbloqueado.');
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const data = query.data;
  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input type="search" placeholder="Buscar por código, destino ou e-mail do dono" aria-label="Buscar links" className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <SelectNative aria-label="Filtrar por situação" className="sm:w-40" value={status} onChange={(e) => setStatus(e.target.value as LinkListStatus | '')}>
          <option value="">Todos</option>
          <option value="active">Ativos</option>
          <option value="expired">Expirados</option>
          <option value="blocked">Bloqueados</option>
        </SelectNative>
      </div>

      <div className="rounded-xl border bg-card">
        {query.isLoading ? (
          <Skeleton className="m-4 h-40" />
        ) : query.isError ? (
          <EmptyState title="Não foi possível carregar" description={getApiErrorMessage(query.error)} />
        ) : !data?.data.length ? (
          <EmptyState icon={Search} title="Nenhum link encontrado" description="Tente outra busca ou outro filtro." />
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Link</TableHead>
                  <TableHead className="hidden md:table-cell">Dono</TableHead>
                  <TableHead className="text-right">Cliques</TableHead>
                  <TableHead className="text-right">Ação</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.data.map((link) => {
                  const state = linkState(link);
                  return (
                    <TableRow key={link.id}>
                      <TableCell className="max-w-[22rem]">
                        <div className="flex items-center gap-2">
                          <ShortUrl url={link.shortUrl} className="min-w-0 text-sm" />
                          {state !== 'active' && <Badge variant={STATE_VARIANT[state]}>{LINK_STATE_LABEL[state]}</Badge>}
                        </div>
                        <a href={link.originalUrl} target="_blank" rel="noreferrer noopener" title={link.originalUrl} className="block truncate text-sm text-muted-foreground hover:text-foreground">
                          {prettyUrl(link.originalUrl)}
                        </a>
                        {link.blockedReason && <p className="truncate text-xs text-destructive">{link.blockedReason}</p>}
                      </TableCell>
                      <TableCell className="hidden max-w-[14rem] truncate text-sm md:table-cell">{link.owner?.email ?? '—'}</TableCell>
                      <TableCell className="text-right tabular-nums">{formatNumber(link.clickCount)}</TableCell>
                      <TableCell className="text-right">
                        {link.status === 'blocked' ? (
                          <Button variant="outline" size="sm" disabled={unblock.isPending} onClick={() => unblock.mutate(link.id)}>
                            Desbloquear
                          </Button>
                        ) : (
                          <Button variant="outline" size="sm" className="hover:border-destructive hover:text-destructive" onClick={() => setBlocking(link)}>
                            Bloquear
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
            <Pagination page={page} pageSize={PAGE_SIZE} total={data.total} onPageChange={setPage} />
          </>
        )}
      </div>

      <BlockLinkDialog
        target={blocking ? prettyUrl(blocking.shortUrl) : null}
        pending={block.isPending}
        onClose={() => setBlocking(null)}
        onConfirm={(reason) => blocking && block.mutate({ id: blocking.id, reason })}
      />
    </div>
  );
}
