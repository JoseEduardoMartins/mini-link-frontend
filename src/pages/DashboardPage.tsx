import { Link } from 'react-router-dom';
import { PageHeader } from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';

export default function DashboardPage() {
  const { user } = useAuth();
  return (
    <div className="space-y-6">
      <PageHeader title={`Olá, ${user?.name.split(' ')[0] ?? ''}`} description="Seus links e como eles estão indo." />
      <Button asChild>
        <Link to="/dashboard/links">Ver meus links</Link>
      </Button>
    </div>
  );
}
