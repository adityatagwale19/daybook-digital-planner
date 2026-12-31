import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { idbStorage } from '@/lib/storage/idbStorage';

export type TxType = 'exp' | 'inc';
export type PayMethod = 'upi' | 'cash' | 'card' | 'bank';

export interface Transaction {
  id: string;
  type: TxType;
  amount: number;
  category: string;
  note: string;
  /** YYYY-MM-DD */
  date: string;
  pay: PayMethod | null;
  created: number;
}

export interface Category {
  id: string;
  name: string;
  color: string;
  /** Monthly limit in rupees, 0 for none. */
  limit: number;
}

export interface Subscription {
  id: string;
  name: string;
  amount: number;
  cycle: 'month' | 'year';
  /** Next payment, YYYY-MM-DD */
  next: string;
}

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'bills', name: 'Bills', color: '#4C7DFF', limit: 0 },
  { id: 'food', name: 'Food', color: '#2FBF71', limit: 0 },
  { id: 'shopping', name: 'Shopping', color: '#FFB020', limit: 0 },
  { id: 'transport', name: 'Transport', color: '#0AA3A8', limit: 0 },
  { id: 'health', name: 'Health', color: '#F2367A', limit: 0 },
  { id: 'fun', name: 'Fun', color: '#FF8A1F', limit: 0 },
  { id: 'family', name: 'Family', color: '#8B5CF6', limit: 0 },
  { id: 'other', name: 'Other', color: '#8C88B8', limit: 0 },
];

export const PAY_METHODS: { id: PayMethod; label: string }[] = [
  { id: 'upi', label: 'UPI' },
  { id: 'cash', label: 'Cash' },
  { id: 'card', label: 'Card' },
  { id: 'bank', label: 'Bank' },
];

interface MoneyState {
  transactions: Transaction[];
  categories: Category[];
  /** Overall monthly spending budget, 0 for none. */
  budget: number;
  subscriptions: Subscription[];

  saveTransaction: (tx: Omit<Transaction, 'id' | 'created'> & { id?: string }) => void;
  removeTransaction: (id: string) => void;
  setBudget: (amount: number) => void;
  setCategoryLimit: (id: string, limit: number) => void;
  saveSubscription: (sub: Omit<Subscription, 'id'> & { id?: string }) => void;
  removeSubscription: (id: string) => void;
  importLegacy: (
    data: Partial<Pick<MoneyState, 'transactions' | 'categories' | 'budget' | 'subscriptions'>>,
  ) => void;
}

export const useMoneyStore = create<MoneyState>()(
  persist(
    (set) => ({
      transactions: [],
      categories: DEFAULT_CATEGORIES,
      budget: 0,
      subscriptions: [],

      saveTransaction: ({ id, ...fields }) =>
        set((s) =>
          id
            ? { transactions: s.transactions.map((t) => (t.id === id ? { ...t, ...fields } : t)) }
            : {
                transactions: [
                  ...s.transactions,
                  { ...fields, id: crypto.randomUUID(), created: Date.now() },
                ],
              },
        ),
      removeTransaction: (id) =>
        set((s) => ({ transactions: s.transactions.filter((t) => t.id !== id) })),
      setBudget: (budget) => set({ budget: Math.max(0, budget) }),
      setCategoryLimit: (id, limit) =>
        set((s) => ({
          categories: s.categories.map((c) =>
            c.id === id ? { ...c, limit: Math.max(0, limit) } : c,
          ),
        })),
      saveSubscription: ({ id, ...fields }) =>
        set((s) =>
          id
            ? { subscriptions: s.subscriptions.map((x) => (x.id === id ? { ...x, ...fields } : x)) }
            : { subscriptions: [...s.subscriptions, { ...fields, id: crypto.randomUUID() }] },
        ),
      removeSubscription: (id) =>
        set((s) => ({ subscriptions: s.subscriptions.filter((x) => x.id !== id) })),

      importLegacy: (data) =>
        set((s) => {
          const ids = new Set(s.transactions.map((t) => t.id));
          const catIds = new Set(s.categories.map((c) => c.id));
          return {
            transactions: [
              ...s.transactions,
              ...(data.transactions ?? []).filter((t) => !ids.has(t.id)),
            ],
            categories: [
              ...s.categories.map((c) => data.categories?.find((x) => x.id === c.id) ?? c),
              ...(data.categories ?? []).filter((c) => !catIds.has(c.id)),
            ],
            budget: s.budget || data.budget || 0,
            subscriptions: [...s.subscriptions, ...(data.subscriptions ?? [])],
          };
        }),
    }),
    {
      name: 'daybook.money',
      version: 1,
      storage: createJSONStorage(() => idbStorage),
      partialize: ({ transactions, categories, budget, subscriptions }) => ({
        transactions,
        categories,
        budget,
        subscriptions,
      }),
    },
  ),
);
