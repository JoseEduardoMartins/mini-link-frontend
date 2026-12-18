import { Navigate, Link, useParams, useSearchParams } from 'react-router-dom';
import { Logo } from '@/components/Logo';
import { ReportForm } from '@/components/ReportForm';
import { Button } from '@/components/ui/button';

const STATES = {
  'not-found': {
    title: 'Este link não existe',
    text: 'Confira se o endereço foi digitado certo. Letras maiúsculas e minúsculas fazem diferença.',
  },
  expired: {
    title: 'Este link expirou',
    text: 'Quem criou o link definiu uma data para ele parar de funcionar, e essa data já passou.',
  },
  blocked: {
    title: 'Este link foi bloqueado',
    text: 'Ele foi desativado por ferir as regras de uso do mini-link, por exemplo por levar a um golpe.',
  },
} as const;

type State = keyof typeof STATES;

/** Para onde o redirect manda quando o link curto não pode ser aberto. */
export default function LinkStatusPage() {
  const { state } = useParams();
  const [params] = useSearchParams();
  if (!state || !(state in STATES)) return <Navigate to="/" replace />;
  const info = STATES[state as State];
  const code = params.get('code')?.slice(0, 64) || undefined;

  return (
    <div className="flex min-h-screen flex-col px-6 py-8">
      <Logo />
      <main className="mx-auto w-full max-w-lg flex-1 py-16">
        {code && (
          <p className="font-mono text-sm text-muted-foreground">
            /<span className="line-through decoration-destructive/70">{code}</span>
          </p>
        )}
        <h1 className="mt-2 font-display text-4xl font-semibold tracking-[-0.03em]">{info.title}</h1>
        <p className="mt-4 text-lg text-muted-foreground">{info.text}</p>
        <div className="mt-8 flex flex-wrap gap-2">
          <Button asChild>
            <Link to="/">Conhecer o mini-link</Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/register">Criar meus links</Link>
          </Button>
        </div>

        {state === 'expired' && code && (
          <details className="mt-14 border-t pt-6">
            <summary className="cursor-pointer text-sm font-medium">Este link levava a algo suspeito? Denuncie</summary>
            <div className="mt-6">
              <ReportForm code={code} />
            </div>
          </details>
        )}
      </main>
    </div>
  );
}
