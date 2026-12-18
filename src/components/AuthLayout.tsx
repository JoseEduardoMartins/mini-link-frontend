import type { ReactNode } from 'react';
import { Logo } from '@/components/Logo';

/** Moldura das telas de entrada: formulário à esquerda, sem distrações. */
export function AuthLayout({
  title,
  description,
  children,
  footer,
}: {
  title: string;
  description?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col px-6 py-8">
      <Logo />
      <div className="flex flex-1 items-center">
        <div className="mx-auto w-full max-w-sm py-10">
          <h1 className="font-display text-3xl font-semibold tracking-[-0.03em]">{title}</h1>
          {description && <p className="mt-2 text-sm text-muted-foreground">{description}</p>}
          <div className="mt-8">{children}</div>
          {footer && <div className="mt-6 text-sm text-muted-foreground">{footer}</div>}
        </div>
      </div>
    </div>
  );
}
