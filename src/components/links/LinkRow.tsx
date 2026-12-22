import { Check, Copy, ExternalLink, Pencil, QrCode, Trash2 } from 'lucide-react';
import type { ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { ShortLink } from '@/types';
import { formatDate, formatNumber, formatRelative, prettyUrl } from '@/utils/format';
import { LINK_STATE_LABEL, linkState } from '@/utils/link-status';

const STATE_VARIANT = { active: 'success', expired: 'warning', blocked: 'destructive' } as const;

interface LinkRowProps {
  link: ShortLink;
  copied: boolean;
  onCopy: () => void;
  onQr: () => void;
  onEdit: () => void;
  onDelete: () => void;
  /** Título vira link para o detalhe, quando houver. */
  renderTitle?: (_title: ReactNode) => ReactNode;
}

/**
 * Uma linha da lista: o que é (nome + destino), o link curto em destaque,
 * cliques e ações. Vira um bloco empilhado no celular.
 */
export function LinkRow({ link, copied, onCopy, onQr, onEdit, onDelete, renderTitle }: LinkRowProps) {
  const state = linkState(link);
  const title = link.title || prettyUrl(link.originalUrl);
  const short = prettyUrl(link.shortUrl);
  const slash = short.indexOf('/');

  return (
    <li className="grid gap-3 px-4 py-4 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_6rem_auto] md:items-center md:gap-6 md:px-5">
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <p className="truncate font-medium">{renderTitle ? renderTitle(title) : title}</p>
          {state !== 'active' && <Badge variant={STATE_VARIANT[state]}>{LINK_STATE_LABEL[state]}</Badge>}
          {link.utmCampaign && (
            <Badge variant="muted" className="min-w-[4.5rem] max-w-[50%] md:hidden lg:inline-flex" title={`Campanha: ${link.utmCampaign}`}>
              <span className="truncate">{link.utmCampaign}</span>
            </Badge>
          )}
        </div>
        <a
          href={link.originalUrl}
          target="_blank"
          rel="noreferrer noopener"
          className="mt-0.5 flex min-w-0 items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
          title={link.originalUrl}
        >
          <span className="truncate">{prettyUrl(link.originalUrl)}</span>
          <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
        </a>
      </div>

      <div className="flex min-w-0 items-center gap-1">
        <a
          href={link.shortUrl}
          target="_blank"
          rel="noreferrer noopener"
          className="flex min-w-0 font-mono text-sm underline-offset-4 hover:underline"
          title={link.shortUrl}
        >
          {/* O domínio pode encolher; o código nunca é cortado. */}
          <span className="truncate text-muted-foreground">{short.slice(0, slash + 1)}</span>
          <span className="shrink-0 font-medium text-primary">{short.slice(slash + 1)}</span>
        </a>
        <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0" aria-label={`Copiar ${short}`} onClick={onCopy}>
          {copied ? <Check className="text-success" /> : <Copy />}
        </Button>
      </div>

      <div className="text-sm md:text-right">
        <span className="font-display text-lg font-semibold tabular-nums">{formatNumber(link.clickCount)}</span>{' '}
        <span className="text-muted-foreground md:block md:text-xs">
          {link.clickCount === 1 ? 'clique' : 'cliques'}
          {link.lastClickedAt && <span className="md:hidden">, último {formatRelative(link.lastClickedAt)}</span>}
        </span>
      </div>

      <div className="flex items-center justify-between gap-1 md:justify-end">
        <span className="text-xs text-muted-foreground md:hidden">Criado em {formatDate(link.createdAt)}</span>
        <div className="flex items-center">
          <Button variant="ghost" size="icon" aria-label="QR Code" title="QR Code" onClick={onQr}>
            <QrCode />
          </Button>
          <Button variant="ghost" size="icon" aria-label="Editar link" title="Editar" onClick={onEdit}>
            <Pencil />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Excluir link"
            title="Excluir"
            className="hover:bg-destructive/10 hover:text-destructive"
            onClick={onDelete}
          >
            <Trash2 />
          </Button>
        </div>
      </div>
    </li>
  );
}
