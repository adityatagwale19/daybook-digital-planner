import { useState } from 'react';
import { Check, Trash2 } from 'lucide-react';
import { Card } from '@/components/Card';
import { burstFrom } from '@/features/celebrate/confetti';
import { today } from '@/lib/date';
import { inr } from '@/lib/money';
import { useStoreReady } from '@/lib/storage/createCollection';
import {
  amounts,
  boxFor,
  CHALLENGE_INFO,
  dateOf,
  growth,
  saved,
  total,
  useSavings,
  type Challenge,
  type ChallengeKind,
} from './savingsStore';
import { LoansCard } from './LoansCard';
import './SavingsTab.css';

const PRESETS: { name: string; kind: ChallengeKind; amount: number; count: number }[] = [
  { name: '₹1 more every day', kind: 'stepup', amount: 1, count: 365 },
  { name: '₹10 more every day, 100 days', kind: 'stepup', amount: 10, count: 100 },
  { name: '52-week challenge', kind: 'weekly', amount: 100, count: 52 },
  { name: '₹50 a day', kind: 'fixed', amount: 50, count: 365 },
  { name: '₹10,000 in 100 boxes', kind: 'boxes', amount: 10000, count: 100 },
];

/** Savings challenges with a box for every day or week, and a chart of how it's growing. */
export function SavingsTab() {
  const ready = useStoreReady(useSavings);
  const challenges = useSavings((s) => s.challenges);
  if (!ready) return null;
  return (
    <>
      <NewChallenge />
      {challenges.map((c) => (
        <ChallengeCard key={c.id} c={c} />
      ))}
      <LoansCard />
    </>
  );
}

function NewChallenge() {
  const add = useSavings((s) => s.addChallenge);
  const has = useSavings((s) => s.challenges.length > 0);
  const [open, setOpen] = useState(!has);
  const [name, setName] = useState('My savings challenge');
  const [kind, setKind] = useState<ChallengeKind>('stepup');
  const [amount, setAmount] = useState(1);
  const [count, setCount] = useState(365);
  const [start, setStart] = useState(today());
  const preview = total({ id: '', name, kind, amount, count, start, done: {}, created: 0 });

  if (!open)
    return (
      <button type="button" className="btn ghost" onClick={() => setOpen(true)}>
        Start another challenge
      </button>
    );
  return (
    <Card title="Start a savings challenge">
      <p className="settings-note">
        Small amounts that grow every day add up fast. Pick one or make your own.
      </p>
      <div className="tag-filter">
        {PRESETS.map((p) => (
          <button
            key={p.name}
            type="button"
            className="chip"
            onClick={() => {
              setName(p.name);
              setKind(p.kind);
              setAmount(p.amount);
              setCount(p.count);
            }}
          >
            {p.name}
          </button>
        ))}
      </div>
      <div className="savings-form">
        <label className="field">
          Name
          <input
            value={name}
            maxLength={40}
            onChange={(e) => setName(e.target.value)}
            placeholder="Goa trip fund"
          />
        </label>
        <label className="field">
          Type
          <select value={kind} onChange={(e) => setKind(e.target.value as ChallengeKind)}>
            {(Object.keys(CHALLENGE_INFO) as ChallengeKind[]).map((k) => (
              <option key={k} value={k}>
                {CHALLENGE_INFO[k].label}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          {kind === 'boxes' ? 'Target (₹)' : kind === 'fixed' ? 'Each day (₹)' : 'Step (₹)'}
          <input
            type="number"
            min={1}
            value={amount}
            onChange={(e) => setAmount(Math.max(1, Number(e.target.value)))}
          />
        </label>
        <label className="field">
          {kind === 'weekly' ? 'Weeks' : kind === 'boxes' ? 'Boxes' : 'Days'}
          <input
            type="number"
            min={5}
            max={400}
            value={count}
            onChange={(e) => setCount(Math.min(400, Math.max(5, Number(e.target.value))))}
          />
        </label>
        {kind !== 'boxes' && (
          <label className="field">
            Start
            <input type="date" value={start} onChange={(e) => setStart(e.target.value)} />
          </label>
        )}
      </div>
      <p className="savings-preview">
        {CHALLENGE_INFO[kind].hint}. <b>You’ll save {inr(preview)}</b>
      </p>
      <div className="row">
        <button
          type="button"
          className="btn"
          onClick={() => {
            add({ name: name.trim() || 'Savings challenge', kind, amount, count, start });
            setOpen(false);
          }}
        >
          Start challenge
        </button>
        {has && (
          <button type="button" className="btn ghost" onClick={() => setOpen(false)}>
            Cancel
          </button>
        )}
      </div>
    </Card>
  );
}

/** A line chart: the plan (dashed) and what you've actually saved (filled), box by box. */
function GrowthChart({ c }: { c: Challenge }) {
  const g = growth(c);
  const max = g[g.length - 1]?.plan || 1;
  const todayBox = Math.max(0, boxFor(c, today()));
  const x = (i: number) => (i / Math.max(1, g.length - 1)) * 300;
  const y = (v: number) => 110 - (v / max) * 100;
  const plan = g
    .map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(p.plan).toFixed(1)}`)
    .join(' ');
  const upto = c.kind === 'boxes' ? g.length : todayBox + 1;
  const got = g
    .slice(0, upto)
    .map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(p.got).toFixed(1)}`)
    .join(' ');
  return (
    <svg
      className="savings-chart"
      viewBox="0 0 300 120"
      preserveAspectRatio="none"
      role="img"
      aria-label={`Saved ${inr(saved(c))} of ${inr(max)}`}
    >
      <line x1="0" y1="110" x2="300" y2="110" className="sc-axis" />
      <path d={`${got} L${x(upto - 1)} 110 L0 110 Z`} className="sc-area" />
      <path d={plan} className="sc-plan" />
      <path d={got} className="sc-got" />
      {c.kind !== 'boxes' && (
        <line x1={x(todayBox)} y1="6" x2={x(todayBox)} y2="110" className="sc-today" />
      )}
    </svg>
  );
}

function ChallengeCard({ c }: { c: Challenge }) {
  const toggle = useSavings((s) => s.toggleBox);
  const remove = useSavings((s) => s.removeChallenge);
  const [confirm, setConfirm] = useState(false);
  const day = today();
  const a = amounts(c);
  const t = total(c);
  const s = saved(c);
  const todayBox = boxFor(c, day);
  const unit = CHALLENGE_INFO[c.kind].unit;
  // Boxes from the past that were never ticked
  const behind = c.kind === 'boxes' ? 0 : a.filter((_, i) => i < todayBox && !c.done[i]).length;

  return (
    <Card>
      <div className="savings-head">
        <div>
          <h2>{c.name}</h2>
          <span className="settings-note">{CHALLENGE_INFO[c.kind].label}</span>
        </div>
        <button
          type="button"
          className="icon-btn"
          aria-label={confirm ? 'Tap again to delete' : 'Delete challenge'}
          title={confirm ? 'Tap again to delete' : 'Delete'}
          onBlur={() => setConfirm(false)}
          onClick={() => (confirm ? remove(c.id) : setConfirm(true))}
        >
          <Trash2 size={17} className={confirm ? 'danger-text' : ''} />
        </button>
      </div>

      <div className="savings-stats">
        <div>
          <b>{inr(s)}</b>
          <small>saved</small>
        </div>
        <div>
          <b>{inr(t - s)}</b>
          <small>to go</small>
        </div>
        <div>
          <b>{Math.round((s / t) * 100)}%</b>
          <small>of {inr(t)}</small>
        </div>
      </div>
      <div className="goal-bar" aria-hidden>
        <i style={{ width: `${(s / t) * 100}%` }} />
      </div>

      {todayBox >= 0 && (
        <div className={`savings-today${c.done[todayBox] ? ' is-done' : ''}`}>
          <span className="hand">{unit === 'week' ? 'This week' : 'Today'}, put aside</span>
          <b>{inr(a[todayBox])}</b>
          <button
            type="button"
            className="btn"
            onClick={(e) => {
              toggle(c.id, todayBox, day);
              if (!c.done[todayBox]) burstFrom(e.currentTarget, { count: 24 });
            }}
          >
            {c.done[todayBox] ? (
              <>
                <Check size={16} /> Saved
              </>
            ) : (
              'I saved it'
            )}
          </button>
        </div>
      )}
      {behind > 0 && (
        <p className="settings-note">
          {behind} earlier {unit}
          {behind > 1 ? 's' : ''} not ticked. Catch up in the grid below, or keep going from today.
        </p>
      )}

      <GrowthChart c={c} />
      <div className="sc-labels">
        <span>{unit === 'box' ? 'First box' : `${unit === 'week' ? 'Week' : 'Day'} 1`}</span>
        <span>
          <i className="sc-key got" /> saved <i className="sc-key plan" /> plan
        </span>
        <span>
          {unit === 'box' ? 'All boxes' : `${unit === 'week' ? 'Week' : 'Day'} ${c.count}`}:{' '}
          {inr(t)}
        </span>
      </div>
      {c.kind !== 'boxes' && (
        <ul className="savings-miles" aria-label="Milestones">
          {[0.1, 0.25, 0.5, 1].map((f) => {
            const i = Math.max(0, Math.round(c.count * f) - 1);
            const at = growth(c)[i].plan;
            return (
              <li key={f} className={s >= at ? 'is-done' : ''}>
                <b>{inr(at)}</b>
                <small>
                  by {unit} {i + 1}
                </small>
              </li>
            );
          })}
        </ul>
      )}

      <details className="savings-grid-wrap" open={c.count <= 60}>
        <summary>
          All {c.count} {unit}s
        </summary>
        <ol className={`savings-grid ${unit}`}>
          {a.map((amt, i) => (
            <li key={i}>
              <button
                type="button"
                className={`${c.done[i] ? 'is-done' : ''}${i === todayBox ? ' is-today' : ''}`}
                aria-pressed={!!c.done[i]}
                title={c.kind === 'boxes' ? inr(amt) : `${dateOf(c, i)}: ${inr(amt)}`}
                aria-label={`${unit} ${i + 1}, ${inr(amt)}${c.done[i] ? ', saved' : ''}`}
                onClick={() => toggle(c.id, i, day)}
              >
                {amt >= 1000 ? `${Math.round(amt / 100) / 10}k` : amt}
              </button>
            </li>
          ))}
        </ol>
      </details>
    </Card>
  );
}
