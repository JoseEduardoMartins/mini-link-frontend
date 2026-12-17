import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

/**
 * Bloco de configuração: título e explicação à esquerda, conteúdo à direita
 * (empilha no mobile). Separadores entre blocos em vez de um cartão por item.
 */
export function Section({
  title,
  description,
  children,
  className,
}: {
  title: string;
  description?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn('grid gap-4 border-t py-8 first:border-t-0 first:pt-2 md:grid-cols-[16rem_1fr] md:gap-10', className)}>
      <div>
        <h2 className="font-display text-lg font-semibold tracking-[-0.01em]">{title}</h2>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}
