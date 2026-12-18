import { cn } from '@/utils/cn';
import { prettyUrl } from '@/utils/format';

/** Link curto com o domínio discreto e o código marcado como texto selecionado. */
export function ShortUrl({ url, className, highlight = false }: { url: string; className?: string; highlight?: boolean }) {
  const short = prettyUrl(url);
  const slash = short.indexOf('/');
  return (
    <span className={cn('inline-flex min-w-0 font-mono', className)}>
      <span className="truncate text-muted-foreground">{short.slice(0, slash + 1)}</span>
      <span className={cn('shrink-0 font-medium', highlight ? 'short-highlight' : 'text-primary')}>
        {short.slice(slash + 1)}
      </span>
    </span>
  );
}
