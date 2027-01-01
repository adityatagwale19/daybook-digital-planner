import { describe, expect, it } from 'vitest';
import { after, daysUntil, monthly } from './renewals';

describe('renewals', () => {
  it('moves to the next date, keeping month ends sensible', () => {
    expect(after({ every: 'month', next: '2027-01-31' })).toBe('2027-02-28');
    expect(after({ every: 'year', next: '2027-03-15' })).toBe('2028-03-15');
    expect(after({ every: 'quarter', next: '2027-11-10' })).toBe('2028-02-10');
    expect(after({ every: 'week', next: '2027-01-01' })).toBe('2027-01-08');
  });

  it('works out the monthly cost and days left', () => {
    expect(monthly({ amount: 1200, every: 'year' })).toBe(100);
    expect(daysUntil('2027-01-10', '2027-01-01')).toBe(9);
  });
});
