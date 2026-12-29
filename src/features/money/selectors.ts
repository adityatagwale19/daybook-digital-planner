import { addDays, parseYmd, toYmd } from '@/lib/date';
import type { Category, Subscription, Transaction } from './moneyStore';

/** "2026-12" from a date */
export const monthOf = (ymd: string) => ymd.slice(0, 7);

export function shiftMonth(month: string, by: number): string {
  const [y, m] = month.split('-').map(Number);
  return toYmd(new Date(y, m - 1 + by, 1)).slice(0, 7);
}

export function monthLabel(month: string): string {
  const [y, m] = month.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
}

export function monthTotals(txs: Transaction[], month: string) {
  let spent = 0;
  let earned = 0;
  for (const t of txs) {
    if (monthOf(t.date) !== month) continue;
    if (t.type === 'exp') spent += t.amount;
    else earned += t.amount;
  }
  return { spent, earned, saved: earned - spent };
}

export interface CategorySpend {
  category: Category;
  spent: number;
}

/** Spending per category for a month, biggest first. Unknown categories fall into "other". */
export function spendByCategory(
  txs: Transaction[],
  categories: Category[],
  month: string,
): CategorySpend[] {
  const totals = new Map<string, number>();
  const known = new Set(categories.map((c) => c.id));
  for (const t of txs) {
    if (t.type !== 'exp' || monthOf(t.date) !== month) continue;
    const id = known.has(t.category) ? t.category : 'other';
    totals.set(id, (totals.get(id) ?? 0) + t.amount);
  }
  return categories
    .map((category) => ({ category, spent: totals.get(category.id) ?? 0 }))
    .filter((c) => c.spent > 0 || c.category.limit > 0)
    .sort((a, b) => b.spent - a.spent);
}

/** How much of the month has passed, 0 to 1. Used to say whether spending is on pace. */
export function monthElapsed(month: string, today: string): number {
  if (monthOf(today) > month) return 1;
  if (monthOf(today) < month) return 0;
  const d = parseYmd(today);
  const days = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  return d.getDate() / days;
}

/** Average monthly spend over the last three full months that have any spending. */
export function averageMonthlySpend(txs: Transaction[], currentMonth: string): number {
  const months = [1, 2, 3].map((n) => shiftMonth(currentMonth, -n));
  const totals = months.map((m) => monthTotals(txs, m).spent).filter((n) => n > 0);
  return totals.length ? totals.reduce((a, b) => a + b, 0) / totals.length : 0;
}

export const monthlyCost = (s: Subscription) => (s.cycle === 'year' ? s.amount / 12 : s.amount);

/** Moves a subscription's next date forward until it is today or later. */
export function rollForward(s: Subscription, today: string): string {
  let next = s.next;
  for (let i = 0; i < 600 && next < today; i++) {
    const d = parseYmd(next);
    next =
      s.cycle === 'year'
        ? toYmd(new Date(d.getFullYear() + 1, d.getMonth(), d.getDate()))
        : toYmd(new Date(d.getFullYear(), d.getMonth() + 1, d.getDate()));
  }
  return next;
}

/** Subscriptions due in the next `days` days. */
export const dueSoon = (subs: Subscription[], today: string, days = 7) =>
  subs.filter((s) => {
    const next = rollForward(s, today);
    return next <= addDays(today, days);
  });
