import { inr, lakhs } from '@/lib/money';
import {
  emi,
  fd,
  lumpSum,
  ppf,
  rd,
  sip,
  sipFor,
  taxNewRegime,
  taxOldRegime,
  type Row,
} from './finance';

export interface CalcField {
  key: string;
  label: string;
  initial: number;
}

export interface CalcResult {
  /** [label, value, highlight] */
  lines: [string, string, boolean?][];
  note?: string;
  rows?: Row[];
}

export interface Calculator {
  id: string;
  name: string;
  about: string;
  fields: CalcField[];
  run: (v: Record<string, number>) => CalcResult;
}

const INFLATION = 6;
const roundUp100 = (n: number) => Math.ceil(n / 100) * 100;
const f = (key: string, label: string, initial: number): CalcField => ({ key, label, initial });

export const CALCULATORS: Calculator[] = [
  {
    id: 'sip',
    name: 'SIP',
    about: 'How a monthly SIP grows, with a yearly step-up',
    fields: [
      f('p', 'Monthly SIP (₹)', 10000),
      f('r', 'Expected return (% a year)', 12),
      f('y', 'Years', 15),
      f('s', 'Step-up each year (%)', 10),
    ],
    run: (v) => {
      const o = sip(v.p, v.r, v.y, v.s);
      return {
        lines: [
          ['You invest', lakhs(o.invested)],
          ['Growth', lakhs(o.value - o.invested)],
          [`Value after ${v.y} years`, lakhs(o.value), true],
        ],
        note: `In today’s money (after ${INFLATION}% inflation) that’s about ${lakhs(o.value / (1 + INFLATION / 100) ** v.y)}. Returns are not guaranteed.`,
        rows: o.rows,
      };
    },
  },
  {
    id: 'lump',
    name: 'Lump sum',
    about: 'One-time investment growth',
    fields: [
      f('p', 'Amount (₹)', 100000),
      f('r', 'Expected return (% a year)', 12),
      f('y', 'Years', 10),
    ],
    run: (v) => {
      const o = lumpSum(v.p, v.r, v.y);
      return {
        lines: [
          ['You invest', lakhs(o.invested)],
          ['Growth', lakhs(o.value - o.invested)],
          ['Value', lakhs(o.value), true],
        ],
        rows: o.rows,
      };
    },
  },
  {
    id: 'goal',
    name: 'Goal planner',
    about: 'Monthly amount needed for a goal',
    fields: [
      f('t', 'Goal cost today (₹)', 1500000),
      f('y', 'Years away', 5),
      f('have', 'Already saved (₹)', 0),
      f('r', 'Expected return (% a year)', 10),
      f('i', 'Inflation (% a year)', INFLATION),
    ],
    run: (v) => {
      const future = v.t * (1 + v.i / 100) ** v.y;
      const have = v.have * (1 + v.r / 100) ** v.y;
      const need = Math.max(0, future - have);
      return {
        lines: [
          ['Cost when you need it', lakhs(future)],
          ['Your savings will be', lakhs(have)],
          ['Invest every month', inr(need ? roundUp100(sipFor(need, v.r, v.y)) : 0), true],
        ],
        note: 'For goals under 3 years, safer options (FD, RD, debt funds) make more sense than equity, even if returns are lower.',
      };
    },
  },
  {
    id: 'fd',
    name: 'FD',
    about: 'Fixed deposit, compounded quarterly',
    fields: [f('p', 'Deposit (₹)', 100000), f('r', 'Interest (% a year)', 7), f('y', 'Years', 3)],
    run: (v) => {
      const o = fd(v.p, v.r, v.y);
      return {
        lines: [
          ['Deposit', inr(o.invested)],
          ['Interest', inr(o.value - o.invested)],
          ['Maturity', inr(o.value), true],
        ],
        note: 'FD interest is added to your income and taxed at your slab rate.',
      };
    },
  },
  {
    id: 'rd',
    name: 'RD',
    about: 'Recurring deposit',
    fields: [
      f('p', 'Monthly deposit (₹)', 5000),
      f('r', 'Interest (% a year)', 6.8),
      f('m', 'Months', 24),
    ],
    run: (v) => {
      const o = rd(v.p, v.r, v.m);
      return {
        lines: [
          ['You deposit', inr(o.invested)],
          ['Interest', inr(o.value - o.invested)],
          ['Maturity', inr(o.value), true],
        ],
      };
    },
  },
  {
    id: 'ppf',
    name: 'PPF',
    about: '15-year PPF maturity',
    fields: [
      f('p', 'Yearly deposit (₹, max 1.5 lakh)', 150000),
      f('r', 'Interest (% a year)', 7.1),
      f('y', 'Years (15, extendable by 5)', 15),
    ],
    run: (v) => {
      const o = ppf(Math.min(v.p, 150000), v.r, Math.max(15, v.y));
      return {
        lines: [
          ['You deposit', lakhs(o.invested)],
          ['Interest', lakhs(o.value - o.invested)],
          ['Maturity (tax-free)', lakhs(o.value), true],
        ],
        note: 'Assumes the same rate throughout. The government reviews the PPF rate every quarter.',
        rows: o.rows,
      };
    },
  },
  {
    id: 'emi',
    name: 'Loan EMI',
    about: 'EMI and total interest',
    fields: [
      f('p', 'Loan amount (₹)', 2500000),
      f('r', 'Interest (% a year)', 8.5),
      f('y', 'Years', 20),
    ],
    run: (v) => {
      const n = v.y * 12;
      const e = emi(v.p, v.r, n);
      return {
        lines: [
          ['EMI', inr(e), true],
          ['Total interest', lakhs(e * n - v.p)],
          ['Total you pay', lakhs(e * n)],
        ],
        note: `Interest is ${Math.round(((e * n - v.p) / (v.p || 1)) * 100)}% of the loan. One extra EMI a year cuts years off a long loan.`,
      };
    },
  },
  {
    id: 'tax',
    name: 'Income tax',
    about: 'New vs old regime, FY 2026-27',
    fields: [
      f('g', 'Gross salary a year (₹)', 1500000),
      f('o', 'Other income a year (₹)', 0),
      f('c80', '80C: PF, PPF, ELSS… (old regime, max 1.5 L)', 150000),
      f('d80', '80D health insurance (old regime)', 25000),
      f('hra', 'HRA exemption (old regime)', 0),
      f('hl', 'Home loan interest (old regime, max 2 L)', 0),
    ],
    run: (v) => {
      const gross = v.g + v.o;
      const newTax = taxNewRegime(Math.max(0, gross - 75000));
      const oldTax = taxOldRegime(
        Math.max(
          0,
          gross - 50000 - Math.min(v.c80, 150000) - v.d80 - v.hra - Math.min(v.hl, 200000),
        ),
      );
      const better = newTax <= oldTax ? 'new' : 'old';
      return {
        lines: [
          ['New regime', inr(newTax), better === 'new'],
          ['Old regime', inr(oldTax), better === 'old'],
          ['You save', inr(Math.abs(newTax - oldTax))],
        ],
        note: `The ${better} regime costs less here (tax including 4% cess). New regime: ₹75,000 standard deduction and no tax on taxable income up to ₹12 lakh. Old regime: ₹50,000 standard deduction plus your deductions. Surcharge above ₹50 lakh isn’t included. Check with a tax professional before filing.`,
      };
    },
  },
  {
    id: 'ctc',
    name: 'CTC to in-hand',
    about: 'Rough monthly take-home',
    fields: [
      f('c', 'CTC a year (₹)', 1200000),
      f('b', 'Basic as % of CTC', 50),
      f('pt', 'Professional tax a year (₹)', 2500),
    ],
    run: (v) => {
      const basic = (v.c * v.b) / 100;
      const pf = Math.min(basic * 0.12, 21600);
      const gratuity = basic * 0.0481;
      const gross = v.c - pf - gratuity;
      const tax = taxNewRegime(Math.max(0, gross - 75000));
      const inHand = gross - pf - v.pt - tax;
      return {
        lines: [
          ['Gross salary', lakhs(gross)],
          ['Your PF a month', inr(pf / 12)],
          ['Income tax a month', inr(tax / 12)],
          ['In-hand a month', inr(inHand / 12), true],
        ],
        note: 'Rough estimate: assumes employer PF (capped at ₹1,800 a month) and gratuity (4.81% of basic) are part of CTC, no variable pay and the new tax regime.',
      };
    },
  },
  {
    id: 'retire',
    name: 'Retirement',
    about: 'Corpus and SIP to retire',
    fields: [
      f('e', 'Monthly expenses today (₹)', 50000),
      f('a', 'Your age', 30),
      f('ra', 'Retire at', 55),
      f('have', 'Retirement savings now (₹)', 0),
      f('r', 'Return before retiring (% a year)', 11),
      f('i', 'Inflation (% a year)', INFLATION),
      f('x', 'Corpus as times yearly expenses', 30),
    ],
    run: (v) => {
      const years = Math.max(1, v.ra - v.a);
      const yearly = v.e * 12 * (1 + v.i / 100) ** years;
      const corpus = yearly * v.x;
      const have = v.have * (1 + v.r / 100) ** years;
      return {
        lines: [
          [`Yearly expenses at ${v.ra}`, lakhs(yearly)],
          ['Corpus you need', lakhs(corpus), true],
          ['SIP a month', inr(roundUp100(Math.max(0, sipFor(corpus - have, v.r, years))))],
        ],
        note: `Uses ${v.x}× yearly expenses. Many Indian planners use 25–33× because of higher inflation.`,
      };
    },
  },
  {
    id: 'infl',
    name: 'Inflation',
    about: 'What things will cost later',
    fields: [
      f('c', 'Cost today (₹)', 100000),
      f('i', 'Inflation (% a year)', INFLATION),
      f('y', 'Years', 10),
    ],
    run: (v) => ({
      lines: [
        ['Today', inr(v.c)],
        [`In ${v.y} years`, inr(v.c * (1 + v.i / 100) ** v.y), true],
        ['₹100 will feel like', `₹${(100 / (1 + v.i / 100) ** v.y).toFixed(0)}`],
      ],
      note: 'This is why money kept idle in a savings account loses value over time.',
    }),
  },
  {
    id: 'emerg',
    name: 'Emergency fund',
    about: 'How much to keep aside',
    fields: [
      f('e', 'Essential monthly expenses (₹)', 40000),
      f('m', 'Months to cover', 6),
      f('have', 'Saved already (₹)', 0),
    ],
    run: (v) => {
      const need = v.e * v.m;
      const gap = Math.max(0, need - v.have);
      return {
        lines: [
          ['Keep aside', inr(need), true],
          ['Still to save', inr(gap)],
          ['At ₹5,000 a month', `${Math.ceil(gap / 5000)} months`],
        ],
        note: 'Keep it where you can get it in a day: savings account, sweep-in FD or a liquid fund. Not in stocks.',
      };
    },
  },
  {
    id: 'cagr',
    name: 'CAGR',
    about: 'Yearly growth between two values',
    fields: [
      f('a', 'Start value (₹)', 100000),
      f('b', 'End value (₹)', 250000),
      f('y', 'Years', 6),
    ],
    run: (v) => ({
      lines: [
        [
          'CAGR',
          `${(v.a > 0 && v.y > 0 ? ((v.b / v.a) ** (1 / v.y) - 1) * 100 : 0).toFixed(2)}% a year`,
          true,
        ],
        ['Total growth', `${(((v.b - v.a) / (v.a || 1)) * 100).toFixed(0)}%`],
      ],
    }),
  },
  {
    id: 'r72',
    name: 'Rule of 72',
    about: 'Years for money to double',
    fields: [f('r', 'Return (% a year)', 12)],
    run: (v) => ({
      lines: [
        ['Doubles in about', `${(72 / (v.r || 1)).toFixed(1)} years`, true],
        ['Exactly', `${(Math.log(2) / Math.log(1 + (v.r || 1) / 100)).toFixed(1)} years`],
      ],
    }),
  },
];
