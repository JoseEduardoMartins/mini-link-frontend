import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/contexts/AuthContext';
import { pendingUrl } from '@/lib/pending-url';

const LONG_URL =
  'https://www.lojaexemplo.com.br/colecoes/natal-2026/presentes?utm_source=instagram&utm_medium=stories&utm_campaign=natal';

/** O que o hero mostra: a URL longa de verdade encolhendo até o link curto. */
function ShrinkDemo() {
  return (
    <div className="mt-12 max-w-3xl" aria-label="Exemplo: uma URL longa vira mini-link.app/natal">
      <p className="shrink-long overflow-hidden whitespace-nowrap font-mono text-sm text-muted-foreground sm:text-base">
        {LONG_URL}
      </p>
      <p className="reveal-short -mt-6 font-mono text-3xl font-medium tracking-tight sm:-mt-7 sm:text-5xl">
        mini-link.app/<span className="short-highlight">natal</span>
      </p>
    </div>
  );
}

export function ShortenHero() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [url, setUrl] = useState('');

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const value = url.trim();
    if (value) pendingUrl.set(value);
    navigate(isAuthenticated ? '/dashboard/links' : '/register');
  };

  return (
    <section className="mx-auto max-w-6xl px-6 pb-20 pt-14 sm:pt-24">
      <h1 className="max-w-4xl font-display text-[2.75rem] font-bold leading-[0.98] tracking-[-0.045em] [font-stretch:85%] sm:text-7xl lg:text-[5.5rem]">
        Seus links menores, suas possibilidades maiores.
      </h1>
      <p className="mt-6 max-w-xl text-lg text-muted-foreground">
        Encurte qualquer endereço, escolha como ele aparece, gere o QR Code e veja quem clicou, de
        onde e quando.
      </p>

      <ShrinkDemo />

      <form onSubmit={onSubmit} className="mt-12 flex max-w-2xl flex-col gap-3 sm:flex-row">
        <label htmlFor="hero-url" className="sr-only">
          Link para encurtar
        </label>
        <Input
          id="hero-url"
          type="url"
          inputMode="url"
          placeholder="Cole aqui um link longo"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          className="h-12 font-mono text-sm"
        />
        <Button type="submit" size="lg" className="h-12">
          Encurtar link
        </Button>
      </form>
      <p className="mt-3 text-sm text-muted-foreground">
        Grátis para até 30 links por mês. Sem cartão.
      </p>
    </section>
  );
}
