import { PageHeader } from '@/components/PageHeader';
import { Card } from '@/components/Card';
import { ACCENTS, type AccentId, type ColorMode } from '@/lib/theme';
import { useAppStore } from '@/store';
import { BackupCard } from '@/features/backup/BackupCard';
import { SecurityCard } from './SecurityCard';
import { RolesCard } from './RolesCard';
import { PagesCard } from './PagesCard';
import { CustomiseCard } from './CustomiseCard';
import { InstallCard } from './InstallCard';
import { AccountCard } from '@/features/account/AccountCard';
import './SettingsPage.css';

const MODES: { id: ColorMode; label: string }[] = [
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
  { id: 'auto', label: 'Auto' },
];

export function SettingsPage() {
  const settings = useAppStore((s) => s.settings);
  const updateSettings = useAppStore((s) => s.updateSettings);

  return (
    <>
      <PageHeader title="Settings" />

      <Card title="Look">
        <div className="segmented" role="group" aria-label="Colour mode">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              aria-pressed={settings.mode === m.id}
              onClick={() => updateSettings({ mode: m.id })}
            >
              {m.label}
            </button>
          ))}
        </div>

        <div className="swatches" role="group" aria-label="Accent colour">
          {(Object.keys(ACCENTS) as AccentId[]).map((id) => (
            <button
              key={id}
              type="button"
              className="swatch"
              style={{ '--sw': ACCENTS[id].light[0] } as React.CSSProperties}
              aria-label={ACCENTS[id].name}
              aria-pressed={settings.accent === id}
              onClick={() => updateSettings({ accent: id })}
            />
          ))}
        </div>
      </Card>

      <RolesCard />
      <CustomiseCard />

      <InstallCard />
      <PagesCard />
      <SecurityCard />
      <AccountCard />
      <BackupCard />
    </>
  );
}
