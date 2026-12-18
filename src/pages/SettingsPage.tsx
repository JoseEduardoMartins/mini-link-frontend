import { PageHeader } from '@/components/PageHeader';
import { DeleteAccountSection, PasswordSection, ProfileSection } from './settings/AccountSections';
import { ApiKeysSection, PlanSection } from './settings/PlanSections';

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Configurações" />
      <div>
        <ProfileSection />
        <PasswordSection />
        <PlanSection />
        <ApiKeysSection />
        <DeleteAccountSection />
      </div>
    </div>
  );
}
