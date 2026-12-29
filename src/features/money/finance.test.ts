import { describe, expect, it } from 'vitest';
import { emi, fd, monthsLeft, ppf, sip, sipFor, taxNewRegime, taxOldRegime } from './finance';

describe('finance maths', () => {
  it('grows a SIP', () => {
    const { invested, value } = sip(10000, 12, 10);
    expect(invested).toBe(1200000);
    // Standard SIP calculators show about ₹23.2 lakh for this case.
    expect(value).toBeGreaterThan(2300000);
    expect(value).toBeLessThan(2340000);
  });

  it('finds the SIP for a target, and back again', () => {
    const monthly = sipFor(1000000, 12, 5);
    expect(sip(monthly, 12, 5).value).toBeCloseTo(1000000, -1);
  });

  it('works out an EMI', () => {
    // ₹25 lakh at 8.5% for 20 years is about ₹21,696.
    expect(Math.round(emi(2500000, 8.5, 240))).toBe(21696);
    expect(monthsLeft(2500000, 8.5, 21696)).toBe(240);
    expect(monthsLeft(100000, 12, 500)).toBe(Infinity);
  });

  it('compounds FDs quarterly and PPF yearly', () => {
    expect(Math.round(fd(100000, 7, 1).value)).toBe(107186);
    expect(ppf(150000, 7.1).invested).toBe(2250000);
  });
});

describe('income tax FY 2026-27', () => {
  it('charges nothing up to ₹12 lakh taxable under the new regime', () => {
    expect(taxNewRegime(1200000)).toBe(0);
  });

  it('gives marginal relief just above ₹12 lakh', () => {
    // Tax can't exceed the income above ₹12 lakh: ₹10,000 plus 4% cess.
    expect(taxNewRegime(1210000)).toBe(10400);
  });

  it('matches the slabs for ₹16 lakh taxable', () => {
    // 20,000 + 40,000 + 60,000 = 1,20,000 plus 4% cess.
    expect(taxNewRegime(1600000)).toBe(124800);
  });

  it('uses the old regime slabs and rebate', () => {
    expect(taxOldRegime(500000)).toBe(0);
    // 12,500 + 1,00,000 = 1,12,500 plus cess.
    expect(taxOldRegime(1000000)).toBe(117000);
  });
});
