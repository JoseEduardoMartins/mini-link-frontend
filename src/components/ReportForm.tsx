import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { FormField } from '@/components/FormField';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SelectNative } from '@/components/ui/select-native';
import { Textarea } from '@/components/ui/textarea';
import { ABUSE_REASON_LABEL, extractCode } from '@/lib/abuse';
import { apiStatus, getApiErrorMessage } from '@/services/api';
import { reportService } from '@/services/report.service';
import type { AbuseReason } from '@/types';

const schema = z.object({
  link: z.string().trim().min(1, 'Informe o link ou o código.').max(300, 'Endereço longo demais.'),
  reason: z.enum(['phishing', 'malware', 'spam', 'illegal', 'other'], { message: 'Escolha um motivo.' }),
  details: z.string().max(1000, 'Use no máximo 1000 caracteres.'),
  reporterEmail: z.union([z.literal(''), z.string().trim().email('E-mail inválido.')]),
});
type Values = z.infer<typeof schema>;

/** Denúncia pública de um link curto. Não exige conta. */
export function ReportForm({ code }: { code?: string }) {
  const [sent, setSent] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { link: code ?? '', reason: '' as AbuseReason, details: '', reporterEmail: '' },
  });

  const onSubmit = async (values: Values) => {
    try {
      await reportService.create({
        code: extractCode(values.link),
        reason: values.reason,
        details: values.details.trim() || null,
        reporterEmail: values.reporterEmail.trim() || null,
      });
      setSent(true);
    } catch (err) {
      if (apiStatus(err) === 404) setError('link', { message: 'Não encontramos um link com esse código.' });
      else setError('root', { message: getApiErrorMessage(err) });
    }
  };

  if (sent) {
    return (
      <div className="flex items-start gap-3 rounded-lg border p-4" role="status">
        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success" aria-hidden="true" />
        <div>
          <p className="font-medium">Denúncia recebida</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Vamos analisar o link. Se ele ferir as regras, deixa de funcionar para todo mundo.
          </p>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {!code && (
        <FormField id="report-link" label="Link curto" error={errors.link?.message} hint="O link inteiro ou só o código depois da barra.">
          <Input id="report-link" className="font-mono" placeholder="mini-link.app/aZ3k9Qx" aria-invalid={!!errors.link} {...register('link')} />
        </FormField>
      )}
      {code && errors.link && <p role="alert" className="text-sm text-destructive">{errors.link.message}</p>}
      <FormField id="report-reason" label="O que há de errado?" error={errors.reason?.message}>
        <SelectNative id="report-reason" aria-invalid={!!errors.reason} {...register('reason')}>
          <option value="" disabled>
            Escolha um motivo
          </option>
          {Object.entries(ABUSE_REASON_LABEL).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </SelectNative>
      </FormField>
      <FormField id="report-details" label="Detalhes (opcional)" error={errors.details?.message}>
        <Textarea id="report-details" rows={3} placeholder="Ex.: a página pede a senha do banco." {...register('details')} />
      </FormField>
      <FormField
        id="report-email"
        label="Seu e-mail (opcional)"
        error={errors.reporterEmail?.message}
        hint="Só para responder sobre esta denúncia."
      >
        <Input id="report-email" type="email" autoComplete="email" {...register('reporterEmail')} />
      </FormField>
      {errors.root && <p role="alert" className="text-sm text-destructive">{errors.root.message}</p>}
      <Button type="submit" disabled={isSubmitting}>
        Enviar denúncia
      </Button>
    </form>
  );
}
