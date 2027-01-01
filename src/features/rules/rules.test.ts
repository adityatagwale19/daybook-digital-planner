import { describe, expect, it } from 'vitest';
import { dayKept, keptStreak, type Rule } from './rulesStore';
import { affirmationFor, sixNineDone, sixNineStreak } from '@/features/manifest/manifestStore';

const rules: Rule[] = [
  { id: 'a', text: 'A', group: 'Mind', pinned: true },
  { id: 'b', text: 'B', group: 'Money', pinned: false },
];

describe('rules', () => {
  it('counts a day only when every rule was kept', () => {
    expect(dayKept(rules, { a: true, b: true })).toBe(true);
    expect(dayKept(rules, { a: true })).toBe(false);
    expect(dayKept(rules, { a: true, b: false })).toBe(false);
  });

  it('counts kept days in a row, even before tonight’s check', () => {
    const checks = { '2027-01-02': { a: true, b: true }, '2027-01-03': { a: true, b: true } };
    expect(keptStreak(rules, checks, '2027-01-04')).toBe(2);
    expect(keptStreak(rules, checks, '2027-01-05')).toBe(0);
  });
});

describe('manifest', () => {
  it('needs all 18 writings for a 3-6-9 day', () => {
    expect(sixNineDone([3, 6, 9])).toBe(true);
    expect(sixNineDone([3, 6, 8])).toBe(false);
    expect(sixNineStreak({ '2027-01-03': [3, 6, 9], '2027-01-04': [3, 6, 9] }, '2027-01-04')).toBe(
      2,
    );
  });

  it('shows the same affirmation all day', () => {
    const list = ['one', 'two', 'three'];
    expect(affirmationFor(list, '2027-01-04')).toBe(affirmationFor(list, '2027-01-04'));
    expect(affirmationFor([], '2027-01-04')).toBe('');
  });
});
