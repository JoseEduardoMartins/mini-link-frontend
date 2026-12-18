import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, Copy, KeyRound } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { useConfirm } from '@/components/ConfirmDialog';
import { Section } from '@/components/Section';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { useCopy } from '@/hooks/useCopy';
import { usePlan } from '@/hooks/usePlan';
import { planFeatures } from '@/lib/plan';
import { apiBaseUrl, getApiErrorMessage } from '@/services/api';
import { apiKeyService, planService } from '@/services/plan.service';
import type { ApiKey } from '@/types';
import { formatDate, formatMoney, formatRelative } from '@/utils/format';

/** O mês vira à meia-noite UTC; mostra o dia nesse fuso para não cair no dia anterior. */
const resetDay = (iso: string) =>
  new Date(iso).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', timeZone: 'UTC' });

export function PlanSection() {
  const { plan, usage, usageLabel, isLoading } = usePlan();
  const plans = useQuery({ queryKey: ['plans'], queryFn: planService.list, staleTime: 5 * 60_000 });

  return (
    <Section title="Plano" description="O que sua conta inclui e quanto já foi usado este mês.">
      {isLoading || !plan || !usage ? (
        <Skeleton className="h-32 w-full" />
      ) : (
        <div className="space-y-6">
          <div>
            <p className="flex flex-wrap items-baseline gap-x-3">
              <span className="font-display text-2xl font-semibold">{plan.name}</span>
              <span className="text-sm text-muted-foreground">
                {plan.priceCents === 0 ? 'Grátis' : `${formatMoney(plan.priceCents)} por mês`}
              </span>
            </p>
            <ul className="mt-3 grid gap-1.5 text-sm sm:grid-cols-2">
              {planFeatures(plan).map((f) => (
                <li key={f} className="flex items-center gap-2">
                  <Check className="h-4 w-4 shrink-0 text-success" aria-hidden="true" /> {f}
                </li>
              ))}
            </ul>
          </div>

          <div className="max-w-md">
            <div className="flex items-baseline justify-between gap-4 text-sm">
              <span>{usageLabel}</span>
              <span className="text-muted-foreground">renova em {resetDay(usage.resetsAt)}</span>
            </div>
            {usage.maxLinksPerMonth !== null && (
              <div
                className="mt-2 h-2 rounded-full bg-muted"
                role="meter"
                aria-label="Links criados este mês"
                aria-valuemin={0}
                aria-valuemax={usage.maxLinksPerMonth}
                aria-valuenow={usage.linksThisMonth}
              >
                <div
                  className={
                    usage.linksThisMonth >= usage.maxLinksPerMonth ? 'h-full rounded-full bg-destructive' : 'h-full rounded-full bg-primary'
                  }
                  style={{ width: `${Math.min(100, (usage.linksThisMonth / Math.max(1, usage.maxLinksPerMonth)) * 100)}%` }}
                />
              </div>
            )}
          </div>

          {plans.data && plans.data.length > 1 && (
            <div className="border-t pt-5">
              <p className="text-sm font-medium">Outros planos</p>
              <ul className="mt-2 divide-y text-sm">
                {plans.data
                  .filter((p) => p.code !== plan.code)
                  .map((p) => (
                    <li key={p.code} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-2.5">
                      <span>
                        <span className="font-medium">{p.name}</span>{' '}
                        <span className="text-muted-foreground">
                          {p.priceCents === 0 ? 'R$ 0' : `${formatMoney(p.priceCents)}/mês`}
                        </span>
                      </span>
                      <span className="text-muted-foreground">{planFeatures(p).slice(0, 2).join(', ')}</span>
                    </li>
                  ))}
              </ul>
              <p className="mt-3 text-xs text-muted-foreground">
                O pagamento pelo site ainda não está disponível. Para mudar de plano, peça ao suporte do mini-link.
              </p>
            </div>
          )}
        </div>
      )}
    </Section>
  );
}

/** Diálogo que mostra a chave recém-criada uma única vez. */
function NewKeyDialog({ secret, onClose }: { secret: string | null; onClose: () => void }) {
  const { copy, copied } = useCopy();
  return (
    <Dialog open={!!secret} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Copie sua chave agora</DialogTitle>
          <DialogDescription>
            Por segurança ela não aparece de novo. Se perder, revogue e crie outra.
          </DialogDescription>
        </DialogHeader>
        {secret && (
          <div className="flex items-center gap-2 rounded-md border bg-muted/50 p-3">
            <code className="min-w-0 flex-1 break-all font-mono text-sm">{secret}</code>
            <Button variant="ghost" size="icon" aria-label="Copiar chave" onClick={() => copy(secret, 'Chave copiada.')}>
              {copied === secret ? <Check className="text-success" /> : <Copy />}
            </Button>
          </div>
        )}
        <DialogFooter>
          <Button onClick={onClose}>Já copiei</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function KeyRow({ apiKey, onRevoke }: { apiKey: ApiKey; onRevoke: () => void }) {
  const revoked = !!apiKey.revokedAt;
  return (
    <li className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3">
      <div className={revoked ? 'min-w-0 text-muted-foreground' : 'min-w-0'}>
        <p className="font-medium">{apiKey.name}</p>
        <p className="text-sm text-muted-foreground">
          <span className="font-mono">{apiKey.prefix}_…</span>, criada em {formatDate(apiKey.createdAt)},{' '}
          {revoked
            ? `revogada em ${formatDate(apiKey.revokedAt)}`
            : apiKey.lastUsedAt
              ? `usada ${formatRelative(apiKey.lastUsedAt)}`
              : 'ainda não usada'}
        </p>
      </div>
      {!revoked && (
        <Button variant="outline" size="sm" className="hover:border-destructive hover:text-destructive" onClick={onRevoke}>
          Revogar
        </Button>
      )}
    </li>
  );
}

export function ApiKeysSection() {
  const { plan, usage } = usePlan();
  const queryClient = useQueryClient();
  const confirm = useConfirm();
  const [name, setName] = useState('');
  const [secret, setSecret] = useState<string | null>(null);
  const enabled = !!plan?.apiAccess;

  const keys = useQuery({ queryKey: ['api-keys'], queryFn: apiKeyService.list, enabled });
  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ['api-keys'] });
    queryClient.invalidateQueries({ queryKey: ['subscription'] });
  };

  const create = useMutation({
    mutationFn: (keyName: string) => apiKeyService.create(keyName),
    onSuccess: ({ key }) => {
      setName('');
      setSecret(key);
      refresh();
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const revoke = useMutation({
    mutationFn: (id: string) => apiKeyService.revoke(id),
    onSuccess: () => {
      toast.success('Chave revogada.');
      refresh();
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const onRevoke = async (apiKey: ApiKey) => {
    const ok = await confirm({
      title: `Revogar “${apiKey.name}”?`,
      description: 'Integrações que usam esta chave param de funcionar na hora.',
      confirmLabel: 'Revogar chave',
      destructive: true,
    });
    if (ok) revoke.mutate(apiKey.id);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (name.trim()) create.mutate(name.trim());
  };

  const atLimit = !!usage && usage.apiKeys >= usage.maxApiKeys;
  const curl = `curl -X POST ${apiBaseUrl()}/v1/links \\
  -H "x-api-key: SUA_CHAVE" \\
  -H "Content-Type: application/json" \\
  -d '{"originalUrl": "https://exemplo.com.br/pagina"}'`;

  return (
    <Section
      title="Chaves de API"
      description="Crie links e leia estatísticas a partir de outros sistemas, como seu CRM ou e-commerce."
    >
      {!plan ? (
        <Skeleton className="h-20 w-full" />
      ) : !enabled ? (
        <div className="flex items-start gap-3 rounded-lg border border-dashed p-4 text-sm">
          <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <p>
            A API faz parte dos planos Pro e Business. Seu plano atual, {plan.name}, usa o mini-link só pelo painel.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          <form onSubmit={submit} className="flex max-w-lg flex-col gap-2 sm:flex-row">
            <Input
              placeholder="Nome da chave, ex.: Loja virtual"
              aria-label="Nome da nova chave"
              maxLength={80}
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={atLimit}
            />
            <Button type="submit" disabled={atLimit || !name.trim() || create.isPending}>
              Criar chave
            </Button>
          </form>
          {usage && (
            <p className="-mt-4 text-xs text-muted-foreground">
              {usage.apiKeys} de {usage.maxApiKeys} chaves ativas
              {atLimit && '. Revogue uma para criar outra.'}
            </p>
          )}

          {keys.isLoading ? (
            <Skeleton className="h-16 w-full" />
          ) : keys.data?.length ? (
            <ul className="divide-y border-y">
              {keys.data.map((k) => (
                <KeyRow key={k.id} apiKey={k} onRevoke={() => onRevoke(k)} />
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">Nenhuma chave criada ainda.</p>
          )}

          <div>
            <p className="mb-2 text-sm font-medium">Exemplo: criar um link</p>
            <pre className="overflow-x-auto rounded-lg bg-foreground p-4 font-mono text-xs leading-relaxed text-background">
              {curl}
            </pre>
            <p className="mt-2 text-xs text-muted-foreground">
              Também há <code className="font-mono">GET /v1/links</code>, <code className="font-mono">GET /v1/links/:id</code>,{' '}
              <code className="font-mono">DELETE /v1/links/:id</code> e <code className="font-mono">GET /v1/links/:id/analytics</code>.
              Limite de 60 chamadas por minuto por chave.
            </p>
          </div>
        </div>
      )}
      <NewKeyDialog secret={secret} onClose={() => setSecret(null)} />
    </Section>
  );
}
