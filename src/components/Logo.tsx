import { Link } from 'react-router-dom';
import { cn } from '@/utils/cn';

/** Marca: o "m" dentro do bloco azul, apoiado na barra amarela de seleção. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={cn('h-7 w-7', className)}>
      <rect width="32" height="32" rx="7" fill="hsl(var(--primary))" />
      <rect x="6" y="19" width="20" height="5" rx="1" fill="hsl(var(--selection))" />
      <path
        d="M8 22V9.5M8 13a4 4 0 0 1 8 0v9M16 13a4 4 0 0 1 8 0v9"
        fill="none"
        stroke="hsl(var(--primary-foreground))"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Logo({ to = '/', className }: { to?: string; className?: string }) {
  return (
    <Link
      to={to}
      className={cn('inline-flex items-center gap-2 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring', className)}
    >
      <LogoMark />
      <span className="font-display text-xl font-bold tracking-[-0.03em]">mini-link</span>
    </Link>
  );
}
