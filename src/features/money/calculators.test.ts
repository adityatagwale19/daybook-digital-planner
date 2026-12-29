import { describe, expect, it } from 'vitest';
import { CALCULATORS } from './calculators';

const run = (id: string, override: Record<string, number> = {}) => {
  const c = CALCULATORS.find((x) => x.id === id)!;
  const values = Object.fromEntries(c.fields.map((f) => [f.key, f.initial]));
  return c.run({ ...values, ...override });
};

describe('calculators', () => {
  it('every calculator gives a highlighted answer with its default values', () => {
    for (const c of CALCULATORS) {
      const r = run(c.id);
      expect(
        r.lines.some(([, , big]) => big),
        c.id,
      ).toBe(true);
      expect(
        r.lines.every(([, value]) => !value.includes('NaN') && !value.includes('Infinity')),
        c.id,
      ).toBe(true);
    }
  });

  it('survives zeros without NaN', () => {
    for (const c of CALCULATORS) {
      const zeros = Object.fromEntries(c.fields.map((f) => [f.key, 0]));
      const r = c.run(zeros);
      expect(
        r.lines.every(([, value]) => !value.includes('NaN')),
        c.id,
      ).toBe(true);
    }
  });

  it('picks the cheaper tax regime', () => {
    // ₹10 lakh salary: taxable ₹9.25 lakh under the new regime pays nothing.
    const r = run('tax', { g: 1000000, c80: 0, d80: 0 });
    expect(r.lines[0]).toEqual(['New regime', '₹0', true]);
  });
});
