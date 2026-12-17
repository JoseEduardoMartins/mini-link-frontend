import { BarChart3, Gauge, Link2, LogOut, Menu, Settings, ShieldCheck, X } from 'lucide-react';
import { useEffect, useState, type ComponentType } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { Logo } from '@/components/Logo';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/utils/cn';

interface NavItem {
  to: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
  end?: boolean;
}

const NAV: NavItem[] = [
  { to: '/dashboard', label: 'Painel', icon: Gauge, end: true },
  { to: '/dashboard/links', label: 'Links', icon: Link2 },
  { to: '/dashboard/analytics', label: 'Estatísticas', icon: BarChart3 },
  { to: '/dashboard/settings', label: 'Configurações', icon: Settings },
];

function NavLinks({ items }: { items: NavItem[] }) {
  return (
    <nav className="flex flex-col gap-0.5" aria-label="Navegação principal">
      {items.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) =>
            cn(
              'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              isActive
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
            )
          }
        >
          <Icon className="h-4 w-4" />
          {label}
        </NavLink>
      ))}
    </nav>
  );
}

function UserBox() {
  const { user, logout } = useAuth();
  return (
    <div className="flex items-center gap-2 border-t pt-4">
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{user?.name}</p>
        <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
      </div>
      <ThemeToggle />
      <Button variant="ghost" size="icon" aria-label="Sair" onClick={logout}>
        <LogOut />
      </Button>
    </div>
  );
}

export function AppLayout() {
  const { isAdmin } = useAuth();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const items = isAdmin ? [...NAV, { to: '/admin', label: 'Administração', icon: ShieldCheck }] : NAV;

  useEffect(() => setOpen(false), [pathname]);

  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col gap-6 border-r bg-card px-4 py-5 md:flex">
        <Logo to="/dashboard" className="px-2" />
        <div className="flex-1">
          <NavLinks items={items} />
        </div>
        <UserBox />
      </aside>

      {/* min-w-0: sem ele o item flex cresce além da tela e tabelas largas vazam. */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b bg-card px-4 py-3 md:hidden">
          <Logo to="/dashboard" />
          <Button variant="ghost" size="icon" aria-label="Abrir menu" onClick={() => setOpen(true)}>
            <Menu />
          </Button>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 md:px-8 md:py-8">
          <Outlet />
        </main>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <button
            className="absolute inset-0 bg-foreground/40"
            aria-label="Fechar menu"
            onClick={() => setOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 flex w-72 max-w-[85%] flex-col gap-6 bg-card px-4 py-5 shadow-xl">
            <div className="flex items-center justify-between">
              <Logo to="/dashboard" className="px-2" />
              <Button variant="ghost" size="icon" aria-label="Fechar menu" onClick={() => setOpen(false)}>
                <X />
              </Button>
            </div>
            <div className="flex-1">
              <NavLinks items={items} />
            </div>
            <UserBox />
          </div>
        </div>
      )}
    </div>
  );
}
