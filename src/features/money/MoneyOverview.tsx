import { useState } from 'react';
import { ChevronLeft, ChevronRight, Minus, Plus, Repeat } from 'lucide-react';
import { Card } from '@/components/Card';
import { parseYmd, relativeDay, today } from '@/lib/date';
import { parseAmount } from '@/lib/money';
import { Amount } from './Amount';
import { useMoneyStore, type Transaction, type TxType } from './moneyStore';
import {
  monthElapsed,
  monthLabel,
  monthOf,
  monthTotals,
  monthlyCost,
  rollForward,
  shiftMonth,
  spendByCategory,
} from './selectors';
import { Empty } from '@/components/Empty';
import { TxEditor } from './TxEditor';

/** "Today", "Yesterday" or "Mon, 21 Dec". */
function dayLabel(d: string): string {
  const rel = relativeDay(d);
  if (rel === 'Today' || rel === 'Yesterday') return rel;
  return parseYmd(d).toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}

interface Props {
  month: string;
  setMonth: (m: string) => void;
  newType: TxType | null;
  onCloseNew: () => void;
}

export function MoneyOverview({ month, setMonth, newType, onCloseNew }: Props) {
  const { transactions, categories, budget, subscriptions, setBudget, setCategoryLimit } =
    useMoneyStore();
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [adding, setAdding] = useState<TxType | null>(null);
  const [editingBudget, setEditingBudget] = useState(false);

  const day = today();
  const { spent, earned } = monthTotals(transactions, month);
  const elapsed = monthElapsed(month, day);
  const rows = spendByCategory(transactions, categories, month);
  const left = budget - spent;
  // With a budget: what's left. With income: what's saved. Otherwise: spend per day so far.
  const daysSoFar = Math.max(
    1,
    Math.round(elapsed * new Date(Number(month.slice(0, 4)), Number(month.slice(5)), 0).getDate()),
  );
  const third = budget
    ? { label: 'Left of budget', value: left }
    : earned
      ? { label: 'Saved', value: earned - spent }
      : { label: 'A day, on average', value: spent / daysSoFar };
  const pace = budget && elapsed > 0 && elapsed < 1 ? spent / (budget * elapsed) : 0;

  const monthTx = transactions
    .filter((t) => monthOf(t.date) === month)
    .sort((a, b) => b.date.localeCompare(a.date) || b.created - a.created);
  const byDay = monthTx.reduce<Record<string, Transaction[]>>(
    (acc, t) => ({ ...acc, [t.date]: [...(acc[t.date] ?? []), t] }),
    {},
  );
  const catOf = (id: string) => categories.find((c) => c.id === id);

  const subsSorted = [...subscriptions]
    .map((s) => ({ ...s, next: rollForward(s, day) }))
    .sort((a, b) => a.next.localeCompare(b.next));
  const subsTotal = subscriptions.reduce((sum, s) => sum + monthlyCost(s), 0);

  return (
    <>
      <div className="money-month">
        <button
          type="button"
          className="icon-btn"
          aria-label="Previous month"
          onClick={() => setMonth(shiftMonth(month, -1))}
        >
          <ChevronLeft size={20} aria-hidden />
        </button>
        <b>{monthLabel(month)}</b>
        <button
          type="button"
          className="icon-btn"
          aria-label="Next month"
          disabled={month >= monthOf(day)}
          onClick={() => setMonth(shiftMonth(month, 1))}
        >
          <ChevronRight size={20} aria-hidden />
        </button>
      </div>

      <section className="money-hero">
        <div>
          <small>Spent</small>
          <b>
            <Amount value={spent} />
          </b>
        </div>
        <div>
          <small>Earned</small>
          <b className="is-good">
            <Amount value={earned} />
          </b>
        </div>
        <div>
          <small>{third.label}</small>
          <b className={third.value < 0 ? 'is-bad' : ''}>
            <Amount value={third.value} />
          </b>
        </div>
        {budget > 0 && (
          <div className="money-budget-bar">
            <div
              className="goal-bar"
              style={
                { '--area': spent > budget ? 'var(--bad)' : 'var(--acc)' } as React.CSSProperties
              }
            >
              <span style={{ width: `${Math.min(100, (spent / budget) * 100)}%` }} />
            </div>
            <p>
              {Math.round((spent / budget) * 100)}% of <Amount value={budget} /> budget
              {pace > 1.1 && ' · spending faster than the month'}
              {pace > 0 && pace < 0.9 && ' · nicely under pace'}
            </p>
          </div>
        )}
      </section>

      <div className="row money-add">
        <button type="button" className="btn" onClick={() => setAdding('exp')}>
          <Minus size={18} aria-hidden /> Expense
        </button>
        <button type="button" className="btn ghost" onClick={() => setAdding('inc')}>
          <Plus size={18} aria-hidden /> Income
        </button>
      </div>

      <Card title="Where it went">
        {rows.length === 0 && <Empty sticker="piggy">No spending this month yet.</Empty>}
        {rows.map(({ category, spent: s }) => {
          const over = category.limit > 0 && s > category.limit;
          const max = category.limit || Math.max(...rows.map((r) => r.spent));
          return (
            <div key={category.id} className="cat-row">
              <span className="cat-name">
                <i style={{ background: category.color }} />
                {category.name}
              </span>
              <span className={over ? 'is-bad' : ''}>
                <Amount value={s} />
                {category.limit > 0 && (
                  <small>
                    {' '}
                    / <Amount value={category.limit} />
                  </small>
                )}
              </span>
              <div
                className="goal-bar"
                style={{ '--area': over ? 'var(--bad)' : category.color } as React.CSSProperties}
              >
                <span style={{ width: `${Math.min(100, (s / (max || 1)) * 100)}%` }} />
              </div>
            </div>
          );
        })}
        <button type="button" className="link-btn" onClick={() => setEditingBudget((v) => !v)}>
          {editingBudget ? 'Done' : 'Set budget and limits'}
        </button>
        {editingBudget && (
          <div className="limits">
            <label className="field">
              Monthly budget
              <input
                inputMode="numeric"
                defaultValue={budget || ''}
                placeholder="No budget"
                onBlur={(e) => setBudget(parseAmount(e.target.value))}
                aria-label="Monthly budget"
              />
            </label>
            {categories.map((c) => (
              <label key={c.id} className="field limit-row">
                {c.name}
                <input
                  inputMode="numeric"
                  defaultValue={c.limit || ''}
                  placeholder="No limit"
                  onBlur={(e) => setCategoryLimit(c.id, parseAmount(e.target.value))}
                  aria-label={`${c.name} limit`}
                />
              </label>
            ))}
          </div>
        )}
      </Card>

      <Card title={`Entries · ${monthTx.length}`}>
        {monthTx.length === 0 && (
          <Empty sticker="coin">Nothing logged for {monthLabel(month)}.</Empty>
        )}
        {Object.entries(byDay).map(([d, list]) => (
          <div key={d} className="tx-day">
            <p className="tx-day-head">{dayLabel(d)}</p>
            {list.map((t) => {
              const c = catOf(t.category);
              return (
                <button key={t.id} type="button" className="tx" onClick={() => setEditing(t)}>
                  <i
                    style={{
                      background: t.type === 'inc' ? 'var(--good)' : (c?.color ?? '#8A8F98'),
                    }}
                  />
                  <span className="tx-main">
                    <b>
                      {t.note ||
                        (t.type === 'inc'
                          ? t.category[0].toUpperCase() + t.category.slice(1)
                          : (c?.name ?? 'Other'))}
                    </b>
                    <small>
                      {t.type === 'inc' ? 'Income' : (c?.name ?? 'Other')}
                      {t.pay && ` · ${t.pay.toUpperCase()}`}
                    </small>
                  </span>
                  <span className={t.type === 'inc' ? 'is-good' : ''}>
                    {t.type === 'inc' ? '+' : '−'}
                    <Amount value={t.amount} />
                  </span>
                </button>
              );
            })}
          </div>
        ))}
      </Card>

      {subscriptions.length > 0 && (
        <Card title="Subscriptions">
          <p className="settings-note">
            About <Amount value={subsTotal} /> a month
          </p>
          {subsSorted.map((s) => (
            <div key={s.id} className="tx">
              <Repeat size={16} aria-hidden />
              <span className="tx-main">
                <b>{s.name}</b>
                <small>Next {relativeDay(s.next)}</small>
              </span>
              <Amount value={s.amount} />
            </div>
          ))}
        </Card>
      )}

      <TxEditor
        open={editing !== null || adding !== null || newType !== null}
        tx={editing}
        defaultType={adding ?? newType ?? 'exp'}
        onClose={() => {
          setEditing(null);
          setAdding(null);
          onCloseNew();
        }}
      />
    </>
  );
}
