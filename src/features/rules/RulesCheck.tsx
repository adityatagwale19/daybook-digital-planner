import { Check, X } from 'lucide-react';
import { burst } from '@/features/celebrate/confetti';
import { today } from '@/lib/date';
import { dayKept, useRules } from './rulesStore';

/** Kept or broken, one tap per rule. Used on the Rules page and in the evening shutdown. */
export function RulesCheck({ onlyPinned = false }: { onlyPinned?: boolean }) {
  const day = today();
  const all = useRules((s) => s.rules);
  const checks = useRules((s) => s.checks[day]);
  const check = useRules((s) => s.check);
  const rules = onlyPinned ? all.filter((r) => r.pinned) : all;

  if (rules.length === 0) return <p className="settings-note">Add a rule to start checking in.</p>;
  return (
    <ul className="rules-check">
      {rules.map((r) => {
        const v = checks?.[r.id];
        return (
          <li key={r.id}>
            <span>{r.text}</span>
            <div className="segmented" role="group" aria-label={r.text}>
              <button
                type="button"
                aria-pressed={v === true}
                aria-label="Kept"
                onClick={() => {
                  check(day, r.id, true);
                  const next = { ...checks, [r.id]: true };
                  if (!dayKept(all, checks) && dayKept(all, next))
                    burst(innerWidth / 2, innerHeight / 3, { count: 60 });
                }}
              >
                <Check size={15} />
              </button>
              <button
                type="button"
                aria-pressed={v === false}
                aria-label="Broken"
                onClick={() => check(day, r.id, false)}
              >
                <X size={15} />
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
