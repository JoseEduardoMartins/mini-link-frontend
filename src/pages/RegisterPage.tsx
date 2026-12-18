import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { AuthLayout } from '@/components/AuthLayout';
import { FormField } from '@/components/FormField';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/contexts/AuthContext';
import { emailSchema, nameSchema, passwordSchema } from '@/lib/schemas';
import { getApiErrorMessage } from '@/services/api';

const schema = z.object({ name: nameSchema, email: emailSchema, password: passwordSchema });
type Values = z.infer<typeof schema>;

export default function RegisterPage() {
  const { register: signUp } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: Values) => {
    setError(null);
    try {
      await signUp(values);
      navigate('/dashboard/links', { replace: true, state: { welcome: true } });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Não foi possível criar a conta. Tente de novo.'));
    }
  };

  return (
    <AuthLayout
      title="Criar conta"
      description="Grátis, sem cartão. 30 links por mês para começar."
      footer={
        <>
          Já tem conta?{' '}
          <Link to="/login" className="font-medium text-primary underline-offset-4 hover:underline">
            Entrar
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <FormField id="name" label="Nome" error={errors.name?.message}>
          <Input id="name" autoComplete="name" autoFocus aria-invalid={!!errors.name} {...register('name')} />
        </FormField>
        <FormField id="email" label="E-mail" error={errors.email?.message}>
          <Input id="email" type="email" autoComplete="email" aria-invalid={!!errors.email} {...register('email')} />
        </FormField>
        <FormField
          id="password"
          label="Senha"
          error={errors.password?.message}
          hint="Pelo menos 8 caracteres, com letras e números."
        >
          <Input id="password" type="password" autoComplete="new-password" aria-invalid={!!errors.password} {...register('password')} />
        </FormField>
        {error && (
          <p role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error}
          </p>
        )}
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? 'Criando conta…' : 'Criar conta'}
        </Button>
        <p className="text-xs text-muted-foreground">
          Ao criar a conta você concorda em não usar o mini-link para spam, golpes ou conteúdo ilegal.
          Links assim são bloqueados.
        </p>
      </form>
    </AuthLayout>
  );
}
