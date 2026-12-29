import { useState } from 'react';
import { Card } from '@/components/Card';
import { lakhs, parseAmount } from '@/lib/money';
import { CALCULATORS } from './calculators';
import type { Row } from './finance';

export function CalculatorsTab() {
  const [id, setId] = useState(CALCULATORS[0].id);
  const [values, setValues] = useState<Record<string, Record<string, string>>>({});

  const calc = CALCULATORS.find((c) => c.id === id)!;
  const current = values[id] ?? {};
  const numbers = Object.fromEntries(
    calc.fields.map((f) => [
      f.key,
      current[f.key] !== undefined ? parseAmount(current[f.key]) : f.initial,
    ]),
  );
  const result = calc.run(numbers);

  const setField = (key: string, value: string) =>
    setValues((all) => ({ ...all, [id]: { ...all[id], [key]: value } }));

  return (
    <>
      <div className="tag-filter calc-picker" role="radiogroup" aria-label="Calculator">
        {CALCULATORS.map((c) => (
          <button
            key={c.id}
            type="button"
            role="radio"
            aria-checked={id === c.id}
            aria-pressed={id === c.id}
            className="chip"
            onClick={() => setId(c.id)}
          >
            {c.name}
          </button>
        ))}
      </div>

      <div className="calc-layout">
        <Card title={calc.name}>
          <p className="settings-note">{calc.about}</p>
          {calc.fields.map((f) => (
            <label key={f.key} className="field">
              {f.label}
              <input
                inputMode="decimal"
                value={current[f.key] ?? String(f.initial)}
                onChange={(e) => setField(f.key, e.target.value)}
              />
            </label>
          ))}
        </Card>

        <Card title="Result">
          <div className="calc-lines" aria-live="polite">
            {result.lines.map(([label, value, big]) => (
              <div key={label} className={big ? 'is-big' : ''}>
                <small>{label}</small>
                <b>{value}</b>
              </div>
            ))}
          </div>
          {result.rows && <GrowthBars rows={result.rows} />}
          {result.note && <p className="settings-note">{result.note}</p>}
        </Card>
      </div>
    </>
  );
}

/** Stacked bars: money put in (light) and growth (accent), up to 15 bars. */
function GrowthBars({ rows }: { rows: Row[] }) {
  if (rows.length < 2) return null;
  const max = Math.max(...rows.map((r) => r[2]));
  const step = Math.ceil(rows.length / 15);
  const shown = rows.filter((_, i) => i % step === step - 1 || i === rows.length - 1);
  const last = rows[rows.length - 1];

  return (
    <>
      <div
        className="growth"
        role="img"
        aria-label={`After ${last[0]} years: ${lakhs(last[1])} put in, worth ${lakhs(last[2])}`}
      >
        {shown.map(([year, invested, value]) => (
          <div key={year}>
            <span style={{ height: `${(value / max) * 100}%` }}>
              <i style={{ height: `${(invested / value) * 100}%` }} />
            </span>
            <small>{year}y</small>
          </div>
        ))}
      </div>
      <p className="mix-legend">
        <span>
          <i style={{ background: 'var(--sunk)', border: '1px solid var(--line)' }} /> You put in
        </span>
        <span>
          <i style={{ background: 'var(--acc)' }} /> Growth
        </span>
      </p>
    </>
  );
}
