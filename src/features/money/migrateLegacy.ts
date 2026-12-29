import { z } from 'zod';
import {
  DEFAULT_CATEGORIES,
  type Category,
  type PayMethod,
  type Subscription,
  type Transaction,
} from './moneyStore';

const legacyMoney = z
  .object({
    budget: z.number().optional(),
    cats: z
      .array(
        z
          .object({
            id: z.string(),
            name: z.string(),
            color: z.string().optional(),
            limit: z.number().optional(),
          })
          .loose(),
      )
      .optional(),
    tx: z
      .array(
        z
          .object({
            id: z.string(),
            amt: z.number(),
            type: z.string().optional(),
            cat: z.string().optional(),
            note: z.string().optional(),
            d: z.string(),
            pay: z.string().nullable().optional(),
            created: z.number().optional(),
          })
          .loose(),
      )
      .optional(),
    subs: z
      .array(
        z
          .object({
            id: z.string(),
            name: z.string(),
            amt: z.number(),
            cycle: z.string().optional(),
            next: z.string(),
          })
          .loose(),
      )
      .optional(),
  })
  .loose();

const PAYS: PayMethod[] = ['upi', 'cash', 'card', 'bank'];

export function migrateLegacyMoney(raw: unknown) {
  const parsed = legacyMoney.safeParse(raw);
  if (!parsed.success) return {};
  const m = parsed.data;

  const categories: Category[] = (m.cats ?? []).map((c) => ({
    id: c.id,
    name: c.name,
    color: c.color ?? DEFAULT_CATEGORIES.find((d) => d.id === c.id)?.color ?? '#8A8F98',
    limit: c.limit ?? 0,
  }));

  const transactions: Transaction[] = (m.tx ?? [])
    .filter((t) => t.amt > 0 && /^\d{4}-\d{2}-\d{2}$/.test(t.d))
    .map((t) => ({
      id: t.id,
      type: t.type === 'inc' ? 'inc' : 'exp',
      amount: t.amt,
      category: t.cat ?? 'other',
      note: t.note ?? '',
      date: t.d,
      pay: PAYS.includes(t.pay as PayMethod) ? (t.pay as PayMethod) : null,
      created: t.created ?? Date.now(),
    }));

  const subscriptions: Subscription[] = (m.subs ?? []).map((s) => ({
    id: s.id,
    name: s.name,
    amount: s.amt,
    cycle: s.cycle === 'year' ? 'year' : 'month',
    next: s.next,
  }));

  return { categories, transactions, subscriptions, budget: m.budget ?? 0 };
}
