import { describe, expect, it } from 'vitest';
import { amounts, boxFor, growth, saved, total, type Challenge } from './savingsStore';

const make = (over: Partial<Challenge>): Challenge => ({
  id: 'c',
  name: 'Test',
  kind: 'stepup',
  amount: 1,
  count: 365,
  start: '2027-01-01',
  done: {},
  created: 0,
  ...over,
});

describe('savings challenges', () => {
  it('₹1 more every day for a year adds up to ₹66,795', () => {
    expect(total(make({}))).toBe(66795);
    expect(amounts(make({})).slice(0, 3)).toEqual([1, 2, 3]);
  });

  it('the 52-week challenge with ₹100 steps saves ₹1,37,800', () => {
    expect(total(make({ kind: 'weekly', amount: 100, count: 52 }))).toBe(137800);
  });

  it('step down starts with the biggest box', () => {
    expect(amounts(make({ kind: 'reverse', count: 5 }))).toEqual([5, 4, 3, 2, 1]);
  });

  it('tap-a-box amounts add up exactly to the target', () => {
    const a = amounts(make({ kind: 'boxes', amount: 10000, count: 100 }));
    expect(a).toHaveLength(100);
    expect(a.reduce((x, y) => x + y, 0)).toBe(10000);
    expect(a.every((x) => x > 0)).toBe(true);
  });

  it('finds today’s box and counts what was saved', () => {
    const c = make({ done: { 0: '2027-01-01', 2: '2027-01-03' } });
    expect(boxFor(c, '2027-01-03')).toBe(2);
    expect(boxFor(c, '2026-12-31')).toBe(-1);
    expect(boxFor(make({ kind: 'weekly', count: 52 }), '2027-01-15')).toBe(2);
    expect(saved(c)).toBe(4);
    expect(growth(c).slice(0, 3)).toEqual([
      { plan: 1, got: 1 },
      { plan: 3, got: 1 },
      { plan: 6, got: 4 },
    ]);
  });
});
