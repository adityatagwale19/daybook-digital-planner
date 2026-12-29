import { describe, expect, it } from 'vitest';
import { inr, lakhs, parseAmount } from '@/lib/money';
import { migrateLegacyMoney } from './migrateLegacy';
import { DEFAULT_CATEGORIES, type Transaction } from './moneyStore';
import {
  averageMonthlySpend,
  monthElapsed,
  monthTotals,
  rollForward,
  shiftMonth,
  spendByCategory,
} from './selectors';

const tx = (over: Partial<Transaction>): Transaction => ({
  id: crypto.randomUUID(),
  type: 'exp',
  amount: 100,
  category: 'food',
  note: '',
  date: '2026-12-10',
  pay: 'upi',
  created: 0,
  ...over,
});

describe('money formatting', () => {
  it('uses Indian grouping and short forms', () => {
    expect(inr(1234567)).toBe('₹12,34,567');
    expect(lakhs(1250000)).toBe('₹12.5 L');
    expect(lakhs(25000000)).toBe('₹2.5 Cr');
    expect(lakhs(-45000)).toBe('−₹45,000');
  });

  it('reads amounts people type', () => {
    expect(parseAmount('₹ 1,50,000')).toBe(150000);
    expect(parseAmount('abc')).toBe(0);
  });
});

describe('money selectors', () => {
  const txs = [
    tx({ amount: 500, category: 'food' }),
    tx({ amount: 1500, category: 'bills' }),
    tx({ amount: 300, category: 'mystery' }),
    tx({ type: 'inc', amount: 80000, category: 'salary' }),
    tx({ amount: 999, date: '2026-11-05' }),
  ];

  it('totals a month', () => {
    expect(monthTotals(txs, '2026-12')).toEqual({ spent: 2300, earned: 80000, saved: 77700 });
  });

  it('groups spending by category, unknown ones into Other', () => {
    const rows = spendByCategory(txs, DEFAULT_CATEGORIES, '2026-12');
    expect(rows.map((r) => [r.category.id, r.spent])).toEqual([
      ['bills', 1500],
      ['food', 500],
      ['other', 300],
    ]);
  });

  it('moves between months and measures progress through one', () => {
    expect(shiftMonth('2026-12', 1)).toBe('2027-01');
    expect(monthElapsed('2026-12', '2026-12-31')).toBe(1);
    expect(monthElapsed('2027-01', '2026-12-29')).toBe(0);
  });

  it('averages the last full months', () => {
    expect(averageMonthlySpend(txs, '2026-12')).toBe(999);
  });

  it('rolls a subscription date forward', () => {
    expect(
      rollForward(
        { id: 's', name: 'Netflix', amount: 649, cycle: 'month', next: '2026-10-15' },
        '2026-12-29',
      ),
    ).toBe('2027-01-15');
  });
});

describe('migrating old money data', () => {
  it('maps transactions, limits and subscriptions', () => {
    const out = migrateLegacyMoney({
      budget: 40000,
      cats: [{ id: 'food', name: 'Food', color: '#4F7A5A', limit: 8000 }],
      tx: [
        { id: 't', amt: 250, type: 'exp', cat: 'food', note: 'Lunch', d: '2026-12-01', pay: 'upi' },
        { id: 'bad', amt: 0, d: '2026-12-01' },
      ],
      subs: [{ id: 's', name: 'Spotify', amt: 119, cycle: 'month', next: '2027-01-02' }],
    });
    expect(out.budget).toBe(40000);
    expect(out.transactions).toHaveLength(1);
    expect(out.transactions?.[0]).toMatchObject({
      amount: 250,
      category: 'food',
      note: 'Lunch',
      pay: 'upi',
    });
    expect(out.categories?.[0].limit).toBe(8000);
    expect(out.subscriptions?.[0]).toMatchObject({ name: 'Spotify', amount: 119 });
  });
});

describe('net worth', () => {
  it('adds assets, subtracts loans and groups by class', async () => {
    const { netWorth } = await import('./wealthStore');
    const nw = netWorth(
      [
        { id: 'a', type: 'mf', name: 'Index fund', invested: 100000, value: 130000, updated: '' },
        { id: 'b', type: 'fd', name: 'FD', invested: 50000, value: 50000, updated: '' },
        { id: 'c', type: 'stock', name: 'Stocks', invested: 20000, value: 20000, updated: '' },
      ],
      [{ id: 'l', type: 'car', name: 'Car', outstanding: 60000, rate: 9, emi: 5000 }],
    );
    expect(nw.net).toBe(140000);
    expect(nw.byClass).toEqual([
      ['equity', 150000],
      ['debt', 50000],
    ]);
  });

  it('migrates old wealth data', async () => {
    const { migrateLegacyWealth } = await import('./wealthStore');
    const out = migrateLegacyWealth({
      assets: [{ id: 'x', type: 'ppf', name: 'PPF', invested: 200000, value: 230000 }],
      loans: [{ id: 'y', type: 'home', name: 'Home', outstanding: 2500000, rate: 8.5, emi: 22000 }],
      salary: { net: 90000, method: 'family' },
    });
    expect(out.assets?.[0]).toMatchObject({ value: 230000 });
    expect(out.salary).toEqual({ net: 90000, method: 'family' });
  });
});
