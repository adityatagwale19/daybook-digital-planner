import { addDays } from '@/lib/date';
import { createCollection } from '@/lib/storage/createCollection';

/** Things that renew and cost money: subscriptions, insurance, a domain, a gym pass. */
export type Every = 'month' | 'quarter' | 'year' | 'week';

export interface Renewal {
  id: string;
  name: string;
  amount: number;
  every: Every;
  /** The next renewal date, YYYY-MM-DD. Moves forward when you mark it paid. */
  next: string;
  created: number;
}

export const useRenewals = createCollection<Renewal>('renewals');

export const PER_YEAR: Record<Every, number> = { week: 52, month: 12, quarter: 4, year: 1 };

/** What it costs per month, for comparing. */
export const monthly = (r: Pick<Renewal, 'amount' | 'every'>) =>
  (r.amount * PER_YEAR[r.every]) / 12;

/** The date after the next renewal. */
export function after(r: Pick<Renewal, 'every' | 'next'>) {
  if (r.every === 'week') return addDays(r.next, 7);
  const [y, m, d] = r.next.split('-').map(Number);
  const months = r.every === 'month' ? 1 : r.every === 'quarter' ? 3 : 12;
  const t = new Date(y, m - 1 + months, 1);
  const last = new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate();
  t.setDate(Math.min(d, last));
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())}`;
}

/** Days from today until a date (negative if it has passed). */
export const daysUntil = (day: string, today: string) =>
  Math.round(
    (new Date(`${day}T00:00`).getTime() - new Date(`${today}T00:00`).getTime()) / 86_400_000,
  );
