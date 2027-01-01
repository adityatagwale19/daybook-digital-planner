import { Card } from '@/components/Card';
import { DEFAULT_TABS, NAV_ITEMS } from '@/app/navigation';
import { useAppStore } from '@/store';

const SIZES = [
  { id: 'small', label: 'Small' },
  { id: 'normal', label: 'Normal' },
  { id: 'large', label: 'Large' },
] as const;

/** Text size and which pages sit in the phone's bottom bar. */
export function CustomiseCard() {
  const settings = useAppStore((s) => s.settings);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const tabs = settings.tabs ?? DEFAULT_TABS;

  return (
    <Card title="Make it yours">
      <p className="field-label">Text size</p>
      <div className="segmented" role="group" aria-label="Text size">
        {SIZES.map((s) => (
          <button
            key={s.id}
            type="button"
            aria-pressed={(settings.textSize ?? 'normal') === s.id}
            onClick={() => updateSettings({ textSize: s.id })}
          >
            {s.label}
          </button>
        ))}
      </div>

      <p className="field-label">Phone bottom bar</p>
      <p className="settings-note">Pick three pages. “More” is always there for the rest.</p>
      <div className="customise-tabs">
        {[0, 1, 2].map((slot) => (
          <select
            key={slot}
            value={tabs[slot] ?? DEFAULT_TABS[slot]}
            aria-label={`Bottom bar tab ${slot + 1}`}
            onChange={(e) => {
              const next = [...tabs];
              next[slot] = e.target.value;
              updateSettings({ tabs: next });
            }}
          >
            {NAV_ITEMS.filter((i) => i.path !== 'settings').map((i) => (
              <option key={i.path} value={i.path}>
                {i.label}
              </option>
            ))}
          </select>
        ))}
      </div>
    </Card>
  );
}
