import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { z } from 'zod';
import { AuthLayout } from '@/components/AuthLayout';
import { FormField } from '@/components/FormField';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { emailSchema } from '@/lib/schemas';
import { getApiErrorMessage } from '@/services/api';
import { authService } from '@/services/auth.service';

const schema = z.object({ email: emailSchema });
type Values = z.infer<typeof schema>;

export default function ForgotPasswordPage() {
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema) });

  const onSubmit = async ({ email }: Values) => {
    setError(null);
    try {
      await authService.forgotPassword(email);
      setSentTo(email);
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  const back = (
    <Link to="/login" className="font-medium text-primary underline-offset-4 hover:underline">
      Voltar para o login
    </Link>
  );

  if (sentTo) {
    return (
      <AuthLayout
        title="Confira seu e-mail"
        description={
          <>
            Se existir uma conta com <strong className="text-foreground">{sentTo}</strong>, você vai
            receber um link para criar uma nova senha. O link vale por 1 hora.
          </>
        }
        footer={back}
      >
        <Button variant="outline" onClick={() => setSentTo(null)}>
          Usar outro e-mail
        </Button>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Esqueci a senha"
      description="Informe o e-mail da conta e enviaremos um link para criar uma nova senha."
      footer={back}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <FormField id="email" label="E-mail" error={errors.email?.message}>
          <Input id="email" type="email" autoComplete="email" autoFocus aria-invalid={!!errors.email} {...register('email')} />
        </FormField>
        {error && (
          <p role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error}
          </p>
        )}
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? 'Enviando…' : 'Enviar link'}
        </Button>
      </form>
    </AuthLayout>
  );
}
