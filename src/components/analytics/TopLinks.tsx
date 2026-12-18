import { Link } from 'react-router-dom';
import { ShortUrl } from '@/components/links/ShortUrl';
import type { TopLink } from '@/types';
import { formatNumber, prettyUrl } from '@/utils/format';

/** Os links com mais cliques no período, com barra proporcional ao primeiro. */
export function TopLinks({ links }: { links: TopLink[] }) {
  if (!links.length) return <p className="text-sm text-muted-foreground">Nenhum clique no período ainda.</p>;
  const max = Math.max(1, links[0].clicks);
  return (
    <ol className="divide-y">
      {links.map((link) => (
        <li key={link.id}>
          <Link
            to={`/dashboard/links/${link.id}`}
            className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1.5 py-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="min-w-0">
              <span className="block truncate font-medium group-hover:underline group-hover:underline-offset-4">
                {link.title || prettyUrl(link.originalUrl)}
              </span>
              <ShortUrl url={link.shortUrl} className="max-w-full text-xs" />
            </span>
            <span className="text-right font-display text-lg font-semibold tabular-nums">
              {formatNumber(link.clicks)}
            </span>
            <span className="col-span-2 h-1 rounded-full bg-muted">
              <span
                className="block h-full rounded-full bg-primary/80 group-hover:bg-primary"
                style={{ width: `${Math.max(2, (link.clicks / max) * 100)}%` }}
              />
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
}
