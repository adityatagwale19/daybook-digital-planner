import { useState } from 'react';
import { ALWAYS_SHOWN, NAV_ITEMS } from '@/app/navigation';
import { Card } from '@/components/Card';
import { applyRoles, ROLES, type RoleId } from '@/features/today/layout';
import { TodayLayoutEditor } from '@/features/today/TodayLayoutEditor';
import { useAppStore } from '@/store';

const NONE: string[] = [];

/** Pick what you do, and Daycraft shows the pages, tabs and Today cards that fit. */
export function RolesCard() {
  const saved = useAppStore((s) => s.settings.roles) ?? NONE;
  const update = useAppStore((s) => s.updateSettings);
  const [picked, setPicked] = useState<string[]>(saved);
  const [done, setDone] = useState('');
  const changed = picked.join() !== saved.join();

  return (
    <>
      <Card title="What do you use Daycraft for?">
        <p className="settings-note">
          Pick one or more. Daycraft shows the pages, bottom tabs and Today cards that fit, and
          hides the rest. Hidden pages keep their data, and you can still turn any page on below.
        </p>
        <div className="role-grid">
          {(Object.keys(ROLES) as RoleId[]).map((id) => {
            const r = ROLES[id];
            return (
              <button
                key={id}
                type="button"
                className="role-chip"
                aria-pressed={picked.includes(id)}
                onClick={() =>
                  setPicked(picked.includes(id) ? picked.filter((x) => x !== id) : [...picked, id])
                }
              >
                <span aria-hidden>{r.emoji}</span>
                <b>{r.label}</b>
                <small>{r.blurb}</small>
              </button>
            );
          })}
        </div>
        <div className="row">
          <button
            type="button"
            className="btn"
            disabled={!changed}
            onClick={() => {
              const s = applyRoles(
                picked as RoleId[],
                NAV_ITEMS.map((n) => n.path),
                ALWAYS_SHOWN,
              );
              update({ roles: picked, ...s });
              setDone(
                picked.length
                  ? 'Done. Your menu, tabs and Today now fit what you picked.'
                  : 'Every page is back.',
              );
            }}
          >
            {picked.length ? 'Use these' : 'Show everything'}
          </button>
          {done && !changed && (
            <p className="settings-note" role="status">
              {done}
            </p>
          )}
        </div>
      </Card>
      <Card title="Today page">
        <TodayLayoutEditor />
      </Card>
    </>
  );
}
