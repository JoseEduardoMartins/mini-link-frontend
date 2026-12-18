import { useSearchParams } from 'react-router-dom';
import { PageHeader } from '@/components/PageHeader';
import { cn } from '@/utils/cn';
import { LinksTab } from './LinksTab';
import { ReportsTab } from './ReportsTab';
import { StatsTab } from './StatsTab';
import { UsersTab } from './UsersTab';

const TABS = [
  { id: 'stats', label: 'Indicadores' },
  { id: 'users', label: 'Usuários' },
  { id: 'links', label: 'Links' },
  { id: 'reports', label: 'Denúncias' },
] as const;
type Tab = (typeof TABS)[number]['id'];

export default function AdminPage() {
  const [params, setParams] = useSearchParams();
  const current = (TABS.find((t) => t.id === params.get('tab'))?.id ?? 'stats') as Tab;
  const select = (tab: Tab) => setParams(tab === 'stats' ? {} : { tab }, { replace: true });

  return (
    <div className="space-y-6">
      <PageHeader title="Administração" description="Contas, links e denúncias de toda a plataforma." />
      <div role="tablist" aria-label="Seções da administração" className="flex gap-1 overflow-x-auto shadow-[inset_0_-1px_0_hsl(var(--border))]">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            id={`tab-${t.id}`}
            aria-selected={current === t.id}
            aria-controls={`panel-${t.id}`}
            onClick={() => select(t.id)}
            className={cn(
              'whitespace-nowrap border-b-2 px-3 py-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              current === t.id ? 'border-primary font-medium text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground',
            )}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`panel-${current}`} aria-labelledby={`tab-${current}`}>
        {current === 'stats' && <StatsTab onOpenReports={() => select('reports')} />}
        {current === 'users' && <UsersTab />}
        {current === 'links' && <LinksTab />}
        {current === 'reports' && <ReportsTab />}
      </div>
    </div>
  );
}
