import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { z } from 'zod';
import { FormField } from '@/components/FormField';
import { Section } from '@/components/Section';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/contexts/AuthContext';
import { nameSchema, passwordSchema } from '@/lib/schemas';
import { getApiErrorMessage } from '@/services/api';
import { userService } from '@/services/user.service';

const profileSchema = z.object({ name: nameSchema });

export function ProfileSection() {
  const { user, updateUser } = useAuth();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    values: { name: user?.name ?? '' },
  });

  const onSubmit = async ({ name }: { name: string }) => {
    try {
      const updated = await userService.updateProfile(name);
      updateUser(updated);
      reset({ name: updated.name });
      toast.success('Perfil salvo.');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <Section title="Perfil" description="Seu nome aparece no painel.">
      <form onSubmit={handleSubmit(onSubmit)} className="max-w-md space-y-4" noValidate>
        <FormField id="profile-name" label="Nome" error={errors.name?.message}>
          <Input id="profile-name" autoComplete="name" {...register('name')} />
        </FormField>
        <FormField id="profile-email" label="E-mail" hint="O e-mail de acesso não pode ser alterado.">
          <Input id="profile-email" value={user?.email ?? ''} disabled readOnly />
        </FormField>
        <Button type="submit" disabled={isSubmitting || !isDirty}>
          {isSubmitting ? 'Salvando…' : 'Salvar perfil'}
        </Button>
      </form>
    </Section>
  );
}

const passwordFormSchema = z
  .object({ currentPassword: z.string().min(1, 'Informe a senha atual.'), newPassword: passwordSchema, confirm: z.string() })
  .refine((v) => v.newPassword === v.confirm, { path: ['confirm'], message: 'As senhas não são iguais.' });
type PasswordValues = z.infer<typeof passwordFormSchema>;

export function PasswordSection() {
  const { user, login } = useAuth();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PasswordValues>({ resolver: zodResolver(passwordFormSchema) });

  const onSubmit = async (values: PasswordValues) => {
    try {
      await userService.changePassword(values.currentPassword, values.newPassword);
      // Trocar a senha derruba todas as sessões, inclusive esta: entra de novo.
      if (user) await login({ email: user.email, password: values.newPassword });
      reset({ currentPassword: '', newPassword: '', confirm: '' });
      toast.success('Senha alterada. As outras sessões foram encerradas.');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <Section title="Senha" description="Ao trocar a senha, você sai de todos os outros dispositivos.">
      <form onSubmit={handleSubmit(onSubmit)} className="max-w-md space-y-4" noValidate>
        <FormField id="currentPassword" label="Senha atual" error={errors.currentPassword?.message}>
          <Input id="currentPassword" type="password" autoComplete="current-password" {...register('currentPassword')} />
        </FormField>
        <FormField id="newPassword" label="Nova senha" error={errors.newPassword?.message} hint="Pelo menos 8 caracteres, com letras e números.">
          <Input id="newPassword" type="password" autoComplete="new-password" {...register('newPassword')} />
        </FormField>
        <FormField id="confirmPassword" label="Repita a nova senha" error={errors.confirm?.message}>
          <Input id="confirmPassword" type="password" autoComplete="new-password" {...register('confirm')} />
        </FormField>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Alterando…' : 'Alterar senha'}
        </Button>
      </form>
    </Section>
  );
}

const deleteSchema = z.object({ password: z.string().min(1, 'Informe a senha para confirmar.') });

export function DeleteAccountSection() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof deleteSchema>>({ resolver: zodResolver(deleteSchema) });

  const onSubmit = async ({ password }: { password: string }) => {
    try {
      await userService.deleteAccount(password);
      logout();
      toast.success('Conta excluída. Seus links pararam de funcionar.');
      navigate('/', { replace: true });
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <Section
      title="Excluir conta"
      description="Apaga a conta, todos os links, QR Codes, estatísticas e chaves de API. Não dá para desfazer."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="max-w-md space-y-4" noValidate>
        <FormField id="deletePassword" label="Sua senha" error={errors.password?.message}>
          <Input id="deletePassword" type="password" autoComplete="current-password" {...register('password')} />
        </FormField>
        <Button type="submit" variant="destructive" disabled={isSubmitting}>
          {isSubmitting ? 'Excluindo…' : 'Excluir conta e todos os dados'}
        </Button>
      </form>
    </Section>
  );
}
