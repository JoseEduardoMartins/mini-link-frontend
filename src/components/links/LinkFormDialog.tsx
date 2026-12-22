import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ChevronDown } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { FormField } from '@/components/FormField';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { getApiErrorMessage } from '@/services/api';
import { linkService, type CodeAvailability } from '@/services/link.service';
import type { ShortLink } from '@/types';
import { cn } from '@/utils/cn';
import { fromDateTimeLocal, toDateTimeLocal } from '@/utils/link-status';
import { hasUtm, readUtm, UTM_FIELDS, withUtm } from '@/utils/utm';

const CODE_PATTERN = /^[A-Za-z0-9_-]{3,32}$/;
const SHORT_BASE = (import.meta.env.VITE_SHORT_BASE_URL || 'http://localhost:3003').replace(/^https?:\/\//, '');

const looksLikeUrl = (v: string) => /^https?:\/\/\S+\.\S+/i.test(v);

const schema = z.object({
  originalUrl: z
    .string()
    .trim()
    .min(1, 'Cole o link que você quer encurtar.')
    .max(2048, 'O link pode ter no máximo 2048 caracteres.')
    .refine(looksLikeUrl, 'Use o endereço completo, com http:// ou https://.'),
  title: z.string().trim().max(200, 'Use no máximo 200 caracteres.'),
  code: z
    .string()
    .trim()
    .refine((v) => v === '' || CODE_PATTERN.test(v), 'De 3 a 32 caracteres: letras, números, - e _.'),
  expiresAt: z
    .string()
    .refine((v) => !v || new Date(v).getTime() > Date.now(), 'Escolha uma data no futuro.'),
});
type Values = z.infer<typeof schema>;

interface LinkFormDialogProps {
  open: boolean;
  onOpenChange: (_open: boolean) => void;
  /** Link em edição; sem ele, cria um novo. */
  link?: ShortLink | null;
  initialUrl?: string;
  /** Plano permite código personalizado? `undefined` = ainda não sabemos (deixa tentar). */
  canUseCustomCode?: boolean;
  onCreated?: (_link: ShortLink) => void;
}

/** Disponibilidade do código personalizado enquanto a pessoa digita. */
function useCodeAvailability(code: string, enabled: boolean) {
  const debounced = useDebouncedValue(code.trim(), 400);
  const [state, setState] = useState<{ code: string; result: CodeAvailability } | null>(null);

  useEffect(() => {
    if (!enabled || !CODE_PATTERN.test(debounced)) return;
    let active = true;
    linkService
      .checkCode(debounced)
      .then((result) => active && setState({ code: debounced, result }))
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [debounced, enabled]);

  return state && state.code === code.trim() ? state.result : null;
}

export function LinkFormDialog({
  open,
  onOpenChange,
  link,
  initialUrl,
  canUseCustomCode,
  onCreated,
}: LinkFormDialogProps) {
  const isEdit = !!link;
  const queryClient = useQueryClient();
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(schema) });

  const [utmOpen, setUtmOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const originalUrl = link?.originalUrl ?? initialUrl ?? '';
    setUtmOpen(hasUtm(originalUrl));
    reset({
      originalUrl,
      title: link?.title ?? '',
      code: '',
      expiresAt: toDateTimeLocal(link?.expiresAt),
    });
  }, [open, link, initialUrl, reset]);

  const originalUrl = watch('originalUrl') ?? '';
  const utm = readUtm(originalUrl);
  const canEditUtm = looksLikeUrl(originalUrl.trim());
  const code = watch('code') ?? '';
  const expiresAt = watch('expiresAt');
  const availability = useCodeAvailability(code, open && !isEdit && canUseCustomCode !== false);

  const mutation = useMutation({
    mutationFn: (values: Values) => {
      const payload = {
        originalUrl: values.originalUrl.trim(),
        title: values.title.trim() || null,
        expiresAt: fromDateTimeLocal(values.expiresAt),
      };
      return isEdit
        ? linkService.update(link!.id, payload)
        : linkService.create({ ...payload, code: values.code.trim() || null });
    },
    onSuccess: (saved) => {
      queryClient.invalidateQueries({ queryKey: ['links'] });
      queryClient.invalidateQueries({ queryKey: ['subscription'] });
      queryClient.setQueryData(['link', saved.id], saved);
      onOpenChange(false);
      if (isEdit) toast.success('Link salvo.');
      else onCreated?.(saved);
    },
  });

  const submitError = mutation.error ? getApiErrorMessage(mutation.error) : null;

  return (
    <Dialog open={open} onOpenChange={(next) => !mutation.isPending && onOpenChange(next)}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Editar link' : 'Novo link'}</DialogTitle>
          <DialogDescription>
            {isEdit ? (
              <>
                O endereço curto <span className="font-mono text-foreground">{link!.shortUrl.replace(/^https?:\/\//, '')}</span>{' '}
                não muda. Quem já tem o link passa a ir para o novo destino.
              </>
            ) : (
              'Cole o endereço longo. O código curto é gerado se você não escolher um.'
            )}
          </DialogDescription>
        </DialogHeader>

        <form
          id="link-form"
          onSubmit={handleSubmit((values) => mutation.mutate(values))}
          className="space-y-4"
          noValidate
        >
          <FormField id="originalUrl" label="Link de destino" error={errors.originalUrl?.message}>
            <Input
              id="originalUrl"
              type="url"
              inputMode="url"
              autoFocus
              placeholder="https://"
              className="font-mono text-sm"
              aria-invalid={!!errors.originalUrl}
              {...register('originalUrl')}
            />
          </FormField>

          <div className="rounded-lg border">
            <button
              type="button"
              aria-expanded={utmOpen}
              aria-controls="utm-fields"
              onClick={() => setUtmOpen((v) => !v)}
              className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span>
                Parâmetros UTM <span className="font-normal text-muted-foreground">(opcional)</span>
              </span>
              <ChevronDown className={cn('h-4 w-4 transition-transform', utmOpen && 'rotate-180')} aria-hidden="true" />
            </button>
            {utmOpen && (
              <div id="utm-fields" className="space-y-3 border-t px-3 py-3">
                <p className="text-xs text-muted-foreground">
                  {canEditUtm
                    ? 'Vão no fim do link de destino. O Google Analytics e outras ferramentas do seu site usam esses valores para saber de onde veio a visita.'
                    : 'Preencha o link de destino primeiro.'}
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  {UTM_FIELDS.map((f) => (
                    <FormField
                      key={f.key}
                      id={f.key}
                      label={f.label}
                      hint={f.key === 'utm_campaign' ? 'Também filtra a sua lista de links.' : undefined}
                    >
                      <Input
                        id={f.key}
                        placeholder={f.placeholder}
                        autoComplete="off"
                        spellCheck={false}
                        disabled={!canEditUtm}
                        value={utm[f.key]}
                        onChange={(e) =>
                          setValue('originalUrl', withUtm(originalUrl, f.key, e.target.value), { shouldDirty: true })
                        }
                      />
                    </FormField>
                  ))}
                </div>
              </div>
            )}
          </div>

          <FormField
            id="title"
            label="Nome (opcional)"
            error={errors.title?.message}
            hint="Só para você reconhecer o link na lista."
          >
            <Input id="title" placeholder="Ex.: Campanha de Natal" {...register('title')} />
          </FormField>

          {!isEdit && (
            <FormField
              id="code"
              label="Endereço personalizado (opcional)"
              error={
                errors.code?.message ??
                (availability && availability.available === false ? availability.reason : undefined)
              }
              hint={
                canUseCustomCode === false
                  ? 'Disponível a partir do plano Pro.'
                  : availability?.available
                    ? 'Disponível.'
                    : 'Letras, números, - e _. Diferencia maiúsculas.'
              }
            >
              <div className="flex items-center rounded-md border border-input bg-card focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-background">
                <span className="select-none pl-3 font-mono text-sm text-muted-foreground">{SHORT_BASE}/</span>
                <input
                  id="code"
                  className="h-10 min-w-0 flex-1 rounded-r-md bg-transparent pr-3 font-mono text-sm outline-none disabled:cursor-not-allowed disabled:opacity-50"
                  placeholder="natal-2026"
                  autoComplete="off"
                  spellCheck={false}
                  disabled={canUseCustomCode === false}
                  aria-invalid={!!errors.code || availability?.available === false}
                  {...register('code')}
                />
              </div>
            </FormField>
          )}

          <FormField
            id="expiresAt"
            label="Expira em (opcional)"
            error={errors.expiresAt?.message}
            hint="Depois dessa data, quem clicar vê um aviso de link expirado."
          >
            <div className="flex gap-2">
              <Input id="expiresAt" type="datetime-local" {...register('expiresAt')} />
              {expiresAt && (
                <Button type="button" variant="outline" onClick={() => setValue('expiresAt', '', { shouldDirty: true })}>
                  Sem expiração
                </Button>
              )}
            </div>
          </FormField>

          {submitError && (
            <p role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {submitError}
            </p>
          )}
        </form>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={mutation.isPending}>
            Cancelar
          </Button>
          <Button type="submit" form="link-form" disabled={mutation.isPending}>
            {mutation.isPending ? 'Salvando…' : isEdit ? 'Salvar link' : 'Encurtar link'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
