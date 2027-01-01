import { useState, type FormEvent } from 'react';
import { Check, Trash2 } from 'lucide-react';
import { Card } from '@/components/Card';
import { today } from '@/lib/date';
import { inr } from '@/lib/money';
import { after, daysUntil, monthly, useRenewals, type Every, type Renewal } from './renewals';
import './Renewals.css';

const EVERY: { id: Every; label: string }[] = [
  { id: 'month', label: 'Monthly' },
  { id: 'quarter', label: 'Every 3 months' },
  { id: 'year', label: 'Yearly' },
  { id: 'week', label: 'Weekly' },
];

function addRenewal(r: Omit<Renewal, 'id' | 'created'>) {
  useRenewals.getState().save({ ...r, created: Date.now() });
}

/** Subscriptions and bills that renew, sorted by what's due first. */
export function RenewalsTab() {
  const items = useRenewals((s) => s.items);
  const { save, remove } = useRenewals.getState();
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [every, setEvery] = useState<Every>('month');
  const [next, setNext] = useState(today());
  const day = today();
  const sorted = [...items].sort((a, b) => a.next.localeCompare(b.next));
  const perMonth = items.reduce((s, r) => s + monthly(r), 0);

  const add = (e: FormEvent) => {
    e.preventDefault();
    const amt = Number(amount);
    if (!name.trim() || !amt) return;
    addRenewal({ name: name.trim(), amount: amt, every, next });
    setName('');
    setAmount('');
  };

  return (
    <>
      <Card title="Renewals">
        <div className="savings-stats">
          <div>
            <b>{inr(Math.round(perMonth))}</b>
            <small>a month</small>
          </div>
          <div>
            <b>{inr(Math.round(perMonth * 12))}</b>
            <small>a year</small>
          </div>
          <div>
            <b>{sorted.filter((r) => daysUntil(r.next, day) <= 7).length}</b>
            <small>due this week</small>
          </div>
        </div>
        <form className="renew-form" onSubmit={add}>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Netflix, car insurance, domain…"
            aria-label="Name"
          />
          <input
            type="number"
            min={1}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="₹"
            aria-label="Amount"
          />
          <select
            value={every}
            onChange={(e) => setEvery(e.target.value as Every)}
            aria-label="How often"
          >
            {EVERY.map((x) => (
              <option key={x.id} value={x.id}>
                {x.label}
              </option>
            ))}
          </select>
          <input
            type="date"
            value={next}
            onChange={(e) => setNext(e.target.value)}
            aria-label="Next renewal"
          />
          <button type="submit" className="btn">
            Add
          </button>
        </form>
      </Card>

      {sorted.length > 0 && (
        <Card>
          <ul className="renew-list">
            {sorted.map((r) => {
              const left = daysUntil(r.next, day);
              return (
                <li key={r.id} className={left < 0 ? 'is-late' : left <= 7 ? 'is-soon' : ''}>
                  <div>
                    <b>{r.name}</b>
                    <small>
                      {inr(r.amount)} {EVERY.find((x) => x.id === r.every)?.label.toLowerCase()} ·{' '}
                      {left < 0
                        ? `${-left} days late`
                        : left === 0
                          ? 'due today'
                          : `in ${left} days (${r.next})`}
                    </small>
                  </div>
                  <button
                    type="button"
                    className="btn ghost"
                    title="Paid: move to the next date"
                    onClick={() => save({ ...r, next: after(r) })}
                  >
                    <Check size={15} /> Paid
                  </button>
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label={`Remove ${r.name}`}
                    onClick={() => remove(r.id)}
                  >
                    <Trash2 size={15} />
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="settings-note">
            Tip: cancel what you haven’t used in a month. Add a reminder for big yearly ones.
          </p>
        </Card>
      )}
    </>
  );
}
