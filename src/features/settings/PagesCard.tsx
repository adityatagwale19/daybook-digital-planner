import { ALWAYS_SHOWN, NAV_ITEMS } from '@/app/navigation';
import { Card } from '@/components/Card';
import { useAppStore } from '@/store';

/** Choose which pages show in the menu. Hidden pages keep their data. */
export function PagesCard() {
  const hidden = useAppStore((s) => s.settings.hiddenPages);
  const { updateSettings } = useAppStore.getState();
  const toggle = (path: string) =>
    updateSettings({
      hiddenPages: hidden.includes(path) ? hidden.filter((p) => p !== path) : [...hidden, path],
    });

  return (
    <Card title="Pages">
      <p className="settings-note">
        Turn off pages you don’t use. Their data stays safe and comes back when you turn them on.
      </p>
      <div className="page-toggles">
        {NAV_ITEMS.filter((i) => !ALWAYS_SHOWN.includes(i.path)).map(
          ({ path, label, icon: Icon }) => (
            <label key={path} className="page-toggle">
              <Icon size={18} aria-hidden />
              <span>{label}</span>
              <input
                type="checkbox"
                checked={!hidden.includes(path)}
                onChange={() => toggle(path)}
              />
            </label>
          ),
        )}
      </div>
    </Card>
  );
}
