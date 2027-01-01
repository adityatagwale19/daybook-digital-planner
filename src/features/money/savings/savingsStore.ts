import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { addDays } from '@/lib/date';
import { idbStorage } from '@/lib/storage/idbStorage';

/*
 * Savings challenges. Each one is a row of boxes (days or weeks), each box an amount to put
 * aside. Tick a box when you've saved it. Plus money you lent or borrowed.
 *
 *   stepup   box n = n × step          ₹1, ₹2, ₹3 … (365 days of ₹1 steps = ₹66,795)
 *   reverse  the same boxes, biggest first, for people who start strong
 *   weekly   52-week challenge: week n = n × step
 *   fixed    the same amount every day
 *   boxes    a target split into mixed amounts you tick in any order (envelope style)
 */

export type ChallengeKind = 'stepup' | 'reverse' | 'weekly' | 'fixed' | 'boxes';

export interface Challenge {
  id: string;
  name: string;
  kind: ChallengeKind;
  /** The step (₹ per day or week), the fixed amount, or for 'boxes' the target. */
  amount: number;
  /** Number of boxes: days, weeks or envelopes. */
  count: number;
  start: string;
  /** Indexes of boxes ticked, with the day they were ticked. */
  done: Record<number, string>;
  created: number;
}

export interface Loan {
  id: string;
  person: string;
  amount: number;
  /** 'lent': they owe you; 'borrowed': you owe them. */
  dir: 'lent' | 'borrowed';
  date: string;
  due: string | null;
  note: string;
  settled: boolean;
}

export const CHALLENGE_INFO: Record<
  ChallengeKind,
  { label: string; hint: string; unit: 'day' | 'week' | 'box' }
> = {
  stepup: {
    label: 'Step up every day',
    hint: 'Save ₹1 on day 1, ₹2 on day 2, and so on',
    unit: 'day',
  },
  reverse: {
    label: 'Step down every day',
    hint: 'Start with the biggest amount while you are keen',
    unit: 'day',
  },
  weekly: {
    label: '52-week challenge',
    hint: 'Week 1 saves one step, week 52 saves 52 steps',
    unit: 'week',
  },
  fixed: { label: 'Same every day', hint: 'A small fixed amount each day', unit: 'day' },
  boxes: {
    label: 'Tap a box',
    hint: 'A target split into mixed amounts. Tick any box, any day',
    unit: 'box',
  },
};

/** A fixed, shuffled split of a target into `count` round amounts, the same every time. */
function boxAmounts(target: number, count: number) {
  // Round to ₹100, ₹10 or ₹1, whichever keeps every box above zero
  const unit = target / count >= 300 ? 100 : target / count >= 30 ? 10 : 1;
  const pieces = Array.from({ length: count }, (_, i) => ((i * 37) % count) + 1);
  const sum = pieces.reduce((a, b) => a + b, 0);
  const out = pieces.map((p) => Math.max(unit, Math.floor(((p / sum) * target) / unit) * unit));
  // Share out what rounding left over, one unit at a time, then any rupees to the last box
  let left = target - out.reduce((a, b) => a + b, 0);
  for (let i = 0; left >= unit && i < count * 50; i++) {
    out[i % count] += unit;
    left -= unit;
  }
  for (let i = count - 1; left < 0 && i >= 0; i--) {
    const take = Math.min(out[i] - unit, -left);
    out[i] -= take;
    left += take;
  }
  out[count - 1] += left;
  return out;
}

/** The amount for each box of a challenge. */
export function amounts(c: Pick<Challenge, 'kind' | 'amount' | 'count'>): number[] {
  const n = Array.from({ length: c.count }, (_, i) => i + 1);
  switch (c.kind) {
    case 'stepup':
    case 'weekly':
      return n.map((i) => i * c.amount);
    case 'reverse':
      return n.map((i) => (c.count - i + 1) * c.amount);
    case 'fixed':
      return n.map(() => c.amount);
    case 'boxes':
      return boxAmounts(c.amount, c.count);
  }
}

export const total = (c: Challenge) => amounts(c).reduce((a, b) => a + b, 0);
export const saved = (c: Challenge) => {
  const a = amounts(c);
  return Object.keys(c.done).reduce((s, i) => s + (a[Number(i)] ?? 0), 0);
};

/** Which box belongs to a date (days since start, or weeks), or -1 outside the challenge. */
export function boxFor(c: Challenge, day: string) {
  if (c.kind === 'boxes') return -1;
  const days = Math.round(
    (new Date(`${day}T00:00`).getTime() - new Date(`${c.start}T00:00`).getTime()) / 86_400_000,
  );
  const i = c.kind === 'weekly' ? Math.floor(days / 7) : days;
  return i >= 0 && i < c.count ? i : -1;
}

/** The date a box is meant for. */
export const dateOf = (c: Challenge, i: number) =>
  addDays(c.start, c.kind === 'weekly' ? i * 7 : i);

/** Cumulative planned and saved amounts, box by box, for the growth chart. */
export function growth(c: Challenge) {
  const a = amounts(c);
  let plan = 0;
  let got = 0;
  return a.map((x, i) => {
    plan += x;
    if (c.done[i]) got += x;
    return { plan, got };
  });
}

interface SavingsState {
  challenges: Challenge[];
  loans: Loan[];
  addChallenge: (c: Omit<Challenge, 'id' | 'done' | 'created'>) => void;
  toggleBox: (id: string, i: number, day: string) => void;
  removeChallenge: (id: string) => void;
  saveLoan: (l: Omit<Loan, 'id'> & { id?: string }) => void;
  removeLoan: (id: string) => void;
}

export const useSavings = create<SavingsState>()(
  persist(
    (set) => ({
      challenges: [],
      loans: [],
      addChallenge: (c) =>
        set((s) => ({
          challenges: [
            ...s.challenges,
            { ...c, id: crypto.randomUUID(), done: {}, created: Date.now() },
          ],
        })),
      toggleBox: (id, i, day) =>
        set((s) => ({
          challenges: s.challenges.map((c) => {
            if (c.id !== id) return c;
            const done = { ...c.done };
            if (done[i]) delete done[i];
            else done[i] = day;
            return { ...c, done };
          }),
        })),
      removeChallenge: (id) =>
        set((s) => ({ challenges: s.challenges.filter((c) => c.id !== id) })),
      saveLoan: ({ id, ...fields }) =>
        set((s) =>
          id
            ? { loans: s.loans.map((l) => (l.id === id ? { ...l, ...fields } : l)) }
            : { loans: [{ ...fields, id: crypto.randomUUID() }, ...s.loans] },
        ),
      removeLoan: (id) => set((s) => ({ loans: s.loans.filter((l) => l.id !== id) })),
    }),
    {
      name: 'daybook.savings',
      version: 1,
      storage: createJSONStorage(() => idbStorage),
      partialize: ({ challenges, loans }) => ({ challenges, loans }),
    },
  ),
);
