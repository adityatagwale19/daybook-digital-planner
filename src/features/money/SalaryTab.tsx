import { Card } from '@/components/Card';
import { parseAmount } from '@/lib/money';
import { Amount } from './Amount';
import { KIND_COLORS, SPLITS } from './splits';
import { useWealthStore, type SplitMethod } from './wealthStore';

export function SalaryTab() {
  const salary = useWealthStore((s) => s.salary);
  const setSalary = useWealthStore((s) => s.setSalary);
  const plan = SPLITS[salary.method];
  const kindTotal = (kind: string) =>
    plan.buckets.filter((b) => b[2] === kind).reduce((s, b) => s + b[1], 0);

  return (
    <>
      <Card title="Your in-hand salary">
        <label className="tx-amount">
          <span aria-hidden>₹</span>
          <input
            inputMode="numeric"
            defaultValue={salary.net || ''}
            placeholder="0"
            aria-label="Monthly in-hand salary"
            onBlur={(e) => setSalary({ net: parseAmount(e.target.value) })}
          />
        </label>
        <p className="settings-note">What reaches your bank each month, after tax and PF.</p>
      </Card>

      <Card title="How to split it">
        <div className="tag-filter" role="radiogroup" aria-label="Method">
          {(Object.keys(SPLITS) as SplitMethod[]).map((m) => (
            <button
              key={m}
              type="button"
              role="radio"
              aria-checked={salary.method === m}
              className="chip"
              aria-pressed={salary.method === m}
              onClick={() => setSalary({ method: m })}
            >
              {SPLITS[m].name}
            </button>
          ))}
        </div>
        <p className="settings-note">{plan.about}</p>

        <div
          className="mix-bar"
          role="img"
          aria-label={`Needs ${kindTotal('need')}%, wants ${kindTotal('want')}%, saving ${kindTotal('save')}%, giving ${kindTotal('give')}%`}
        >
          {plan.buckets.map(([label, pct, kind]) => (
            <span key={label} style={{ width: `${pct}%`, background: KIND_COLORS[kind] }} />
          ))}
        </div>

        <ul className="buckets">
          {plan.buckets.map(([label, pct, kind, icon]) => (
            <li key={label}>
              <span aria-hidden>{icon}</span>
              <span className="tx-main">
                <b>{label}</b>
                <small style={{ color: KIND_COLORS[kind] }}>
                  {pct}% ·{' '}
                  {kind === 'need'
                    ? 'Need'
                    : kind === 'want'
                      ? 'Want'
                      : kind === 'save'
                        ? 'Save'
                        : 'Give'}
                </small>
              </span>
              <b>{salary.net ? <Amount value={(salary.net * pct) / 100} /> : `${pct}%`}</b>
            </li>
          ))}
        </ul>
        {salary.net > 0 && (
          <p className="settings-note">
            That’s <Amount value={(salary.net * kindTotal('save')) / 100} /> a month saved and
            invested, or <Amount value={(salary.net * kindTotal('save') * 12) / 100} short /> a
            year.
          </p>
        )}
      </Card>
    </>
  );
}
