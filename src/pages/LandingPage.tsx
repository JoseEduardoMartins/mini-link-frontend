import { Link } from 'react-router-dom';
import { FeatureList } from '@/components/landing/FeatureList';
import { PlansSection } from '@/components/landing/PlansSection';
import { ShortenHero } from '@/components/landing/ShortenHero';
import { Logo } from '@/components/Logo';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';

export default function LandingPage() {
  const { isAuthenticated } = useAuth();
  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <Logo />
        <nav className="flex items-center gap-1 sm:gap-2">
          <ThemeToggle />
          {isAuthenticated ? (
            <Button asChild>
              <Link to="/dashboard">Ir para o painel</Link>
            </Button>
          ) : (
            <>
              <Button asChild variant="ghost">
                <Link to="/login">Entrar</Link>
              </Button>
              <Button asChild>
                <Link to="/register">Criar conta</Link>
              </Button>
            </>
          )}
        </nav>
      </header>

      <main>
        <ShortenHero />
        <FeatureList />

        <section className="mx-auto max-w-6xl px-6 py-20">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl font-semibold tracking-[-0.03em]">
              Quem clica não é rastreado
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Para contar visitantes únicos usamos um código que muda todo dia, nunca o endereço IP.
              Você vê o país e o tipo de aparelho; ninguém vê quem é a pessoa.
            </p>
          </div>
        </section>

        <PlansSection />
      </main>

      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-6 py-8 text-sm text-muted-foreground sm:flex-row sm:justify-between">
          <span>mini-link — seus links menores, suas possibilidades maiores.</span>
          <Link to="/denunciar" className="hover:text-foreground">Recebeu um link suspeito? Denuncie</Link>
        </div>
      </footer>
    </div>
  );
}
