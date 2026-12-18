import { PageHeader } from '@/components/PageHeader';
import { DeleteAccountSection, PasswordSection, ProfileSection } from './settings/AccountSections';

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Configurações" />
      <div>
        <ProfileSection />
        <PasswordSection />
        <DeleteAccountSection />
      </div>
    </div>
  );
}
