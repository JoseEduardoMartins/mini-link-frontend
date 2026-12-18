import { Link } from 'react-router-dom';
import { AuthLayout } from '@/components/AuthLayout';
import { ReportForm } from '@/components/ReportForm';

/** Denúncia de qualquer link curto (golpe, vírus, spam), sem precisar de conta. */
export default function ReportPage() {
  return (
    <AuthLayout
      title="Denunciar um link"
      description="Recebeu um link do mini-link que leva a golpe, vírus ou spam? Conte para a gente. Não é preciso ter conta."
      footer={<Link to="/" className="hover:text-foreground">Voltar para o início</Link>}
    >
      <ReportForm />
    </AuthLayout>
  );
}
