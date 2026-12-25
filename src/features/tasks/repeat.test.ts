import { describe, expect, it } from 'vitest';
import { nextOccurrence, repeatLabel } from './repeat';

describe('repeating tasks', () => {
  it('daily goes to tomorrow', () => {
    expect(nextOccurrence({ type: 'day' }, '2026-12-25')).toBe('2026-12-26');
  });

  it('weekdays skip the weekend', () => {
    // 25 Dec 2026 is a Friday
    expect(nextOccurrence({ type: 'weekdays' }, '2026-12-25')).toBe('2026-12-28');
  });

  it('weekly lands on the chosen weekday', () => {
    expect(nextOccurrence({ type: 'week', dow: 1 }, '2026-12-25')).toBe('2026-12-28');
  });

  it('monthly on the 31st uses the last day of short months', () => {
    expect(nextOccurrence({ type: 'month', dom: 31 }, '2027-01-31')).toBe('2027-02-28');
  });

  it('describes the rule in words', () => {
    expect(repeatLabel({ type: 'month', dom: 2 })).toBe('Monthly on the 2nd');
    expect(repeatLabel({ type: 'week', dow: 3 })).toBe('Every Wed');
  });
});
