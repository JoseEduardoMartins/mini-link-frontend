import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { z } from 'zod';
import { AuthLayout } from '@/components/AuthLayout';
import { FormField } from '@/components/FormField';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { passwordSchema } from '@/lib/schemas';
import { getApiErrorMessage } from '@/services/api';
import { authService } from '@/services/auth.service';

const schema = z
  .object({ newPassword: passwordSchema, confirm: z.string() })
  .refine((v) => v.newPassword === v.confirm, { path: ['confirm'], message: 'As senhas não são iguais.' });
type Values = z.infer<typeof schema>;

export default function ResetPasswordPage() {
  const [params] = useSearchParams();
  const token = params.get('token') ?? '';
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema) });

  if (!token) {
    return (
      <AuthLayout
        title="Link incompleto"
        description="Este link de redefinição não tem o código de segurança. Peça um novo."
      >
        <Button asChild>
          <Link to="/forgot-password">Pedir novo link</Link>
        </Button>
      </AuthLayout>
    );
  }

  const onSubmit = async ({ newPassword }: Values) => {
    setError(null);
    try {
      await authService.resetPassword(token, newPassword);
      toast.success('Senha alterada. Entre com a nova senha.');
      navigate('/login', { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  return (
    <AuthLayout title="Nova senha" description="Escolha a nova senha da sua conta.">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <FormField id="newPassword" label="Nova senha" error={errors.newPassword?.message} hint="Pelo menos 8 caracteres, com letras e números.">
          <Input id="newPassword" type="password" autoComplete="new-password" autoFocus aria-invalid={!!errors.newPassword} {...register('newPassword')} />
        </FormField>
        <FormField id="confirm" label="Repita a nova senha" error={errors.confirm?.message}>
          <Input id="confirm" type="password" autoComplete="new-password" aria-invalid={!!errors.confirm} {...register('confirm')} />
        </FormField>
        {error && (
          <p role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error}{' '}
            <Link to="/forgot-password" className="underline">
              Pedir novo link
            </Link>
          </p>
        )}
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? 'Salvando…' : 'Salvar nova senha'}
        </Button>
      </form>
    </AuthLayout>
  );
}
