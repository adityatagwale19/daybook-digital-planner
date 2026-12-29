import { useState, type FormEvent } from 'react';
import { Sheet } from '@/components/Sheet';
import { parseAmount } from '@/lib/money';
import { today } from '@/lib/date';
import {
  PAY_METHODS,
  useMoneyStore,
  type PayMethod,
  type Transaction,
  type TxType,
} from './moneyStore';

interface Props {
  open: boolean;
  tx: Transaction | null;
  defaultType?: TxType;
  onClose: () => void;
}

export function TxEditor({ open, tx, defaultType = 'exp', onClose }: Props) {
  return (
    <Sheet
      open={open}
      title={tx ? 'Edit entry' : defaultType === 'inc' ? 'Add income' : 'Add expense'}
      onClose={onClose}
    >
      <TxForm key={tx?.id ?? defaultType} tx={tx} defaultType={defaultType} onDone={onClose} />
    </Sheet>
  );
}

function TxForm({
  tx,
  defaultType,
  onDone,
}: {
  tx: Transaction | null;
  defaultType: TxType;
  onDone: () => void;
}) {
  const categories = useMoneyStore((s) => s.categories);
  const { saveTransaction, removeTransaction } = useMoneyStore.getState();

  const [type, setType] = useState<TxType>(tx?.type ?? defaultType);
  const [amount, setAmount] = useState(tx ? String(tx.amount) : '');
  const [category, setCategory] = useState(
    tx?.category ?? (defaultType === 'inc' ? 'salary' : 'food'),
  );
  const [note, setNote] = useState(tx?.note ?? '');
  const [date, setDate] = useState(tx?.date ?? today());
  const [pay, setPay] = useState<PayMethod | null>(tx?.pay ?? 'upi');

  const value = parseAmount(amount);
  const incomeKinds = ['salary', 'freelance', 'interest', 'gift', 'other'];

  const save = (e: FormEvent) => {
    e.preventDefault();
    if (value <= 0) return;
    saveTransaction({ id: tx?.id, type, amount: value, category, note: note.trim(), date, pay });
    onDone();
  };

  return (
    <form onSubmit={save}>
      <div className="segmented tx-type" role="group" aria-label="Type">
        <button
          type="button"
          aria-pressed={type === 'exp'}
          onClick={() => {
            setType('exp');
            setCategory('food');
          }}
        >
          Expense
        </button>
        <button
          type="button"
          aria-pressed={type === 'inc'}
          onClick={() => {
            setType('inc');
            setCategory('salary');
          }}
        >
          Income
        </button>
      </div>

      <label className="tx-amount">
        <span aria-hidden>₹</span>
        <input
          inputMode="decimal"
          value={amount}
          onChange={(e) => setAmount(e.target.value.replace(/[^\d.,]/g, ''))}
          placeholder="0"
          aria-label="Amount"
          autoFocus
          required
        />
      </label>

      <div className="field">
        {type === 'exp' ? 'Category' : 'Source'}
        <div
          className="tag-filter"
          role="radiogroup"
          aria-label={type === 'exp' ? 'Category' : 'Source'}
        >
          {type === 'exp'
            ? categories.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  role="radio"
                  aria-checked={category === c.id}
                  className="chip cat-chip"
                  style={{ '--cat': c.color } as React.CSSProperties}
                  onClick={() => setCategory(c.id)}
                >
                  {c.name}
                </button>
              ))
            : incomeKinds.map((k) => (
                <button
                  key={k}
                  type="button"
                  role="radio"
                  aria-checked={category === k}
                  className="chip"
                  onClick={() => setCategory(k)}
                >
                  {k[0].toUpperCase() + k.slice(1)}
                </button>
              ))}
        </div>
      </div>

      <label className="field">
        Note
        <input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder={type === 'exp' ? 'Lunch with team, petrol…' : 'December salary'}
        />
      </label>

      <div className="field-row">
        <label className="field">
          Date
          <input
            type="date"
            value={date}
            max={today()}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </label>
        <label className="field">
          Paid by
          <select
            value={pay ?? ''}
            onChange={(e) => setPay((e.target.value || null) as PayMethod | null)}
          >
            {PAY_METHODS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
            <option value="">Not set</option>
          </select>
        </label>
      </div>

      <div className="row" style={{ justifyContent: 'space-between' }}>
        <button type="submit" className="btn" disabled={value <= 0}>
          Save
        </button>
        {tx && (
          <button
            type="button"
            className="btn danger"
            onClick={() => {
              removeTransaction(tx.id);
              onDone();
            }}
          >
            Delete
          </button>
        )}
      </div>
    </form>
  );
}
