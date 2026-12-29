/**
 * Personal finance maths. All rates are yearly percentages.
 * Rows are [year, total put in, value] for growth charts.
 */
export type Row = [year: number, invested: number, value: number];

/** Monthly SIP, invested at the start of each month, with an optional yearly step-up. */
export function sip(monthly: number, rate: number, years: number, stepUp = 0) {
  const r = rate / 1200;
  let value = 0;
  let invested = 0;
  let amount = monthly;
  const rows: Row[] = [];
  for (let m = 1; m <= years * 12; m++) {
    value = (value + amount) * (1 + r);
    invested += amount;
    if (m % 12 === 0) {
      rows.push([m / 12, invested, value]);
      amount *= 1 + stepUp / 100;
    }
  }
  return { invested, value, rows };
}

export function lumpSum(amount: number, rate: number, years: number) {
  const rows: Row[] = [];
  for (let y = 1; y <= years; y++) rows.push([y, amount, amount * (1 + rate / 100) ** y]);
  return { invested: amount, value: amount * (1 + rate / 100) ** years, rows };
}

/** Monthly SIP needed to reach `target` in `years`. */
export function sipFor(target: number, rate: number, years: number): number {
  const r = rate / 1200;
  const n = years * 12;
  if (n <= 0) return target;
  return r ? target / ((((1 + r) ** n - 1) / r) * (1 + r)) : target / n;
}

/** Fixed deposit compounded quarterly. */
export const fd = (amount: number, rate: number, years: number) => ({
  invested: amount,
  value: amount * (1 + rate / 400) ** (4 * years),
});

/** Recurring deposit, quarterly compounding (how Indian banks calculate it). */
export function rd(monthly: number, rate: number, months: number) {
  let value = 0;
  for (let i = 1; i <= months; i++) value += monthly * (1 + rate / 400) ** ((months - i + 1) / 3);
  return { invested: monthly * months, value };
}

export function ppf(yearly: number, rate: number, years = 15) {
  let value = 0;
  const rows: Row[] = [];
  for (let y = 1; y <= years; y++) {
    value = (value + yearly) * (1 + rate / 100);
    rows.push([y, yearly * y, value]);
  }
  return { invested: yearly * years, value, rows };
}

export function emi(principal: number, rate: number, months: number): number {
  const r = rate / 1200;
  if (months <= 0) return principal;
  return r ? (principal * r * (1 + r) ** months) / ((1 + r) ** months - 1) : principal / months;
}

/** Months to clear a loan at this EMI, or Infinity if the EMI doesn't cover the interest. */
export function monthsLeft(balance: number, rate: number, monthly: number): number {
  const r = rate / 1200;
  if (balance <= 0) return 0;
  if (monthly <= balance * r) return Infinity;
  return r
    ? Math.ceil(-Math.log(1 - (balance * r) / monthly) / Math.log(1 + r))
    : Math.ceil(balance / monthly);
}

const slabTax = (income: number, slabs: [limit: number, rate: number][]) => {
  let tax = 0;
  let prev = 0;
  for (const [limit, rate] of slabs) {
    if (income > prev) tax += ((Math.min(income, limit) - prev) * rate) / 100;
    prev = limit;
  }
  return tax;
};

/**
 * Income tax under the new regime, FY 2026-27, resident individual.
 * Budget 2026 kept the FY 2025-26 slabs. Taxable income up to ₹12 lakh pays nothing
 * (section 87A rebate), with marginal relief just above it. Includes 4% cess.
 * Surcharge above ₹50 lakh is not included.
 */
export function taxNewRegime(taxable: number): number {
  let tax = slabTax(taxable, [
    [400000, 0],
    [800000, 5],
    [1200000, 10],
    [1600000, 15],
    [2000000, 20],
    [2400000, 25],
    [Infinity, 30],
  ]);
  tax = taxable <= 1200000 ? 0 : Math.min(tax, taxable - 1200000);
  return Math.round(tax * 1.04);
}

/** Income tax under the old regime (under 60), with the ₹12,500 rebate up to ₹5 lakh. Includes 4% cess. */
export function taxOldRegime(taxable: number): number {
  let tax = slabTax(taxable, [
    [250000, 0],
    [500000, 5],
    [1000000, 20],
    [Infinity, 30],
  ]);
  if (taxable <= 500000) tax = Math.max(0, tax - 12500);
  return Math.round(tax * 1.04);
}
