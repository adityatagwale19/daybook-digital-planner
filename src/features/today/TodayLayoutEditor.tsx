import { Reorder } from '@/components/Reorder';
import { useAppStore } from '@/store';
import { cardOrder, TODAY_CARDS, type Density } from './layout';

const DENSITY: { id: Density; label: string }[] = [
  { id: 'compact', label: 'Compact' },
  { id: 'normal', label: 'Normal' },
  { id: 'comfy', label: 'Roomy' },
];
const NONE: string[] = [];

/** Drag Today's cards into your order, turn some off, and choose the spacing. */
export function TodayLayoutEditor() {
  const order = cardOrder(useAppStore((s) => s.settings.todayCards));
  const off = useAppStore((s) => s.settings.todayOff) ?? NONE;
  const density = useAppStore((s) => s.settings.density) ?? 'normal';
  const update = useAppStore((s) => s.updateSettings);
  const items = order.map((id) => ({ id, label: TODAY_CARDS.find((c) => c.id === id)!.label }));

  return (
    <div className="today-layout">
      <p className="settings-note">
        Drag to reorder. Switch off cards you don’t need. The greeting always stays on top.
      </p>
      <Reorder
        items={items}
        label={(c) => c.label}
        className="today-layout-list"
        onReorder={(list) => update({ todayCards: list.map((x) => x.id) })}
      >
        {(c) => (
          <label className={`today-layout-row${off.includes(c.id) ? ' is-off' : ''}`}>
            <span>{c.label}</span>
            <span className="switch">
              <input
                type="checkbox"
                checked={!off.includes(c.id)}
                aria-label={`Show ${c.label}`}
                onChange={() =>
                  update({
                    todayOff: off.includes(c.id) ? off.filter((x) => x !== c.id) : [...off, c.id],
                  })
                }
              />
              <span />
            </span>
          </label>
        )}
      </Reorder>
      <div className="field">
        Spacing
        <div className="segmented" role="group" aria-label="Spacing">
          {DENSITY.map((d) => (
            <button
              key={d.id}
              type="button"
              aria-pressed={density === d.id}
              onClick={() => update({ density: d.id })}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>
      <button
        type="button"
        className="link-btn"
        onClick={() => update({ todayCards: undefined, todayOff: [], density: 'normal' })}
      >
        Reset to default
      </button>
    </div>
  );
}
