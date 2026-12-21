import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { useConfirm } from '@/components/ConfirmDialog';
import { EmptyState } from '@/components/EmptyState';
import { Pagination } from '@/components/Pagination';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SelectNative } from '@/components/ui/select-native';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useAuth } from '@/contexts/AuthContext';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { getApiErrorMessage } from '@/services/api';
import { adminService } from '@/services/admin.service';
import type { AdminUser, PlanCode } from '@/types';
import { formatDate, formatNumber } from '@/utils/format';

const PAGE_SIZE = 20;

export function UsersTab() {
  const { user: me } = useAuth();
  const queryClient = useQueryClient();
  const confirm = useConfirm();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<'' | 'active' | 'inactive'>('');
  const [page, setPage] = useState(1);
  const debounced = useDebouncedValue(search.trim(), 300);
  useEffect(() => setPage(1), [debounced, status]);

  const params = { page, limit: PAGE_SIZE, search: debounced, status: status || undefined };
  const query = useQuery({
    queryKey: ['admin', 'users', params],
    queryFn: () => adminService.users(params),
    placeholderData: keepPreviousData,
  });
  // Esperado antes do aviso: a lista já mostra o resultado quando ele aparece.
  const refresh = () => queryClient.invalidateQueries({ queryKey: ['admin'] });

  const setPlan = useMutation({
    mutationFn: ({ id, planCode }: { id: string; planCode: PlanCode }) => adminService.setPlan(id, planCode),
    onSuccess: async () => {
      await refresh();
      toast.success('Plano alterado.');
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const toggle = useMutation({
    mutationFn: (u: AdminUser) => adminService.updateUser(u.id, { isActive: !u.isActive }),
    onSuccess: async (u) => {
      await refresh();
      toast.success(u.isActive ? 'Conta reativada.' : 'Conta desativada.');
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const onToggle = async (u: AdminUser) => {
    if (u.isActive) {
      const ok = await confirm({
        title: `Desativar ${u.name}?`,
        description: 'A pessoa sai na hora e não consegue entrar de novo. Os links dela continuam funcionando.',
        confirmLabel: 'Desativar conta',
        destructive: true,
      });
      if (!ok) return;
    }
    toggle.mutate(u);
  };

  const data = query.data;
  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input type="search" placeholder="Buscar por nome ou e-mail" aria-label="Buscar usuários" className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <SelectNative aria-label="Filtrar por situação" className="sm:w-40" value={status} onChange={(e) => setStatus(e.target.value as typeof status)}>
          <option value="">Todos</option>
          <option value="active">Ativos</option>
          <option value="inactive">Desativados</option>
        </SelectNative>
      </div>

      <div className="rounded-xl border bg-card">
        {query.isLoading ? (
          <Skeleton className="m-4 h-40" />
        ) : query.isError ? (
          <EmptyState title="Não foi possível carregar" description={getApiErrorMessage(query.error)} />
        ) : !data?.data.length ? (
          <EmptyState icon={Search} title="Ninguém encontrado" description="Tente outra busca." />
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Pessoa</TableHead>
                  <TableHead>Plano</TableHead>
                  <TableHead className="text-right">Links</TableHead>
                  <TableHead className="hidden md:table-cell">Desde</TableHead>
                  <TableHead className="text-right">Situação</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.data.map((u) => (
                  <TableRow key={u.id}>
                    <TableCell className="max-w-[16rem]">
                      <p className="flex items-center gap-2 truncate font-medium">
                        <span className="truncate">{u.name}</span>
                        {u.role === 'admin' && <Badge variant="secondary">admin</Badge>}
                      </p>
                      <p className="truncate text-sm text-muted-foreground">{u.email}</p>
                    </TableCell>
                    <TableCell>
                      <SelectNative
                        aria-label={`Plano de ${u.name}`}
                        className="h-9 w-32 py-1"
                        value={u.planCode}
                        disabled={setPlan.isPending}
                        onChange={(e) => setPlan.mutate({ id: u.id, planCode: e.target.value as PlanCode })}
                      >
                        <option value="free">Grátis</option>
                        <option value="pro">Pro</option>
                        <option value="business">Business</option>
                      </SelectNative>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{formatNumber(u.linkCount)}</TableCell>
                    <TableCell className="hidden whitespace-nowrap md:table-cell">{formatDate(u.createdAt)}</TableCell>
                    <TableCell className="text-right">
                      {u.id === me?.id ? (
                        <span className="text-sm text-muted-foreground">Você</span>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          className={u.isActive ? 'hover:border-destructive hover:text-destructive' : undefined}
                          onClick={() => onToggle(u)}
                        >
                          {u.isActive ? 'Desativar' : 'Reativar'}
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <Pagination page={page} pageSize={PAGE_SIZE} total={data.total} onPageChange={setPage} />
          </>
        )}
      </div>
    </div>
  );
}
