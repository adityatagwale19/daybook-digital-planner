import { useState } from 'react';
import { Check, X } from 'lucide-react';
import { Card } from '@/components/Card';
import { today } from '@/lib/date';
import { inr } from '@/lib/money';
import { useSavings } from './savingsStore';

/** Money you lent to people or borrowed from them, so nothing is forgotten. */
export function LoansCard() {
  const loans = useSavings((s) => s.loans);
  const saveLoan = useSavings((s) => s.saveLoan);
  const removeLoan = useSavings((s) => s.removeLoan);
  const [person, setPerson] = useState('');
  const [amount, setAmount] = useState('');
  const [dir, setDir] = useState<'lent' | 'borrowed'>('lent');
  const [due, setDue] = useState('');
  const open = loans.filter((l) => !l.settled);
  const owedToMe = open.filter((l) => l.dir === 'lent').reduce((s, l) => s + l.amount, 0);
  const iOwe = open.filter((l) => l.dir === 'borrowed').reduce((s, l) => s + l.amount, 0);

  return (
    <Card title="Lent and borrowed">
      <div className="savings-stats">
        <div>
          <b>{inr(owedToMe)}</b>
          <small>people owe you</small>
        </div>
        <div>
          <b>{inr(iOwe)}</b>
          <small>you owe</small>
        </div>
      </div>
      <form
        className="loan-form"
        onSubmit={(e) => {
          e.preventDefault();
          const amt = Number(amount);
          if (!person.trim() || !amt) return;
          saveLoan({
            person: person.trim(),
            amount: amt,
            dir,
            date: today(),
            due: due || null,
            note: '',
            settled: false,
          });
          setPerson('');
          setAmount('');
          setDue('');
        }}
      >
        <div className="segmented" role="group" aria-label="Direction">
          <button type="button" aria-pressed={dir === 'lent'} onClick={() => setDir('lent')}>
            I lent
          </button>
          <button
            type="button"
            aria-pressed={dir === 'borrowed'}
            onClick={() => setDir('borrowed')}
          >
            I borrowed
          </button>
        </div>
        <input
          value={person}
          placeholder="Who"
          aria-label="Person"
          onChange={(e) => setPerson(e.target.value)}
        />
        <input
          type="number"
          min={1}
          value={amount}
          placeholder="₹"
          aria-label="Amount"
          onChange={(e) => setAmount(e.target.value)}
        />
        <input
          type="date"
          value={due}
          aria-label="Pay back by (optional)"
          title="Pay back by (optional)"
          onChange={(e) => setDue(e.target.value)}
        />
        <button type="submit" className="btn">
          Add
        </button>
      </form>
      <ul className="loan-list">
        {loans.map((l) => (
          <li key={l.id} className={l.settled ? 'is-done' : ''}>
            <span className={`chip ${l.dir}`}>{l.dir === 'lent' ? 'Owes you' : 'You owe'}</span>
            <b>{l.person}</b>
            <span>{inr(l.amount)}</span>
            {l.due && !l.settled && (
              <small className={l.due < today() ? 'danger-text' : ''}>by {l.due}</small>
            )}
            <button
              type="button"
              className="icon-btn"
              aria-pressed={l.settled}
              aria-label={l.settled ? 'Mark not settled' : 'Mark settled'}
              title={l.settled ? 'Settled' : 'Mark settled'}
              onClick={() => saveLoan({ ...l, settled: !l.settled })}
            >
              <Check size={16} />
            </button>
            <button
              type="button"
              className="icon-btn"
              aria-label={`Remove ${l.person}`}
              onClick={() => removeLoan(l.id)}
            >
              <X size={16} />
            </button>
          </li>
        ))}
      </ul>
    </Card>
  );
}
