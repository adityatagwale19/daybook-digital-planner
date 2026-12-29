import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { z } from 'zod';
import { idbStorage } from '@/lib/storage/idbStorage';

export type AssetClass = 'equity' | 'debt' | 'mixed' | 'gold' | 'cash' | 'property' | 'other';

export const ASSET_TYPES: { id: string; label: string; cls: AssetClass; icon: string }[] = [
  { id: 'mf', label: 'Mutual fund / SIP', cls: 'equity', icon: '📈' },
  { id: 'stock', label: 'Stocks', cls: 'equity', icon: '📊' },
  { id: 'etf', label: 'Index fund / ETF', cls: 'equity', icon: '🧺' },
  { id: 'fd', label: 'Fixed deposit', cls: 'debt', icon: '🏦' },
  { id: 'rd', label: 'Recurring deposit', cls: 'debt', icon: '🔁' },
  { id: 'ppf', label: 'PPF', cls: 'debt', icon: '🛡️' },
  { id: 'epf', label: 'EPF / PF', cls: 'debt', icon: '🧾' },
  { id: 'nps', label: 'NPS', cls: 'mixed', icon: '👴' },
  { id: 'gold', label: 'Gold / SGB / gold ETF', cls: 'gold', icon: '🪙' },
  { id: 'savings', label: 'Savings account / cash', cls: 'cash', icon: '💵' },
  { id: 'property', label: 'Property', cls: 'property', icon: '🏠' },
  { id: 'other', label: 'Other', cls: 'other', icon: '📦' },
];

export const ASSET_CLASSES: Record<AssetClass, { label: string; color: string }> = {
  equity: { label: 'Equity', color: '#3D6FB4' },
  debt: { label: 'Debt / fixed', color: '#4F7A5A' },
  mixed: { label: 'Mixed (NPS)', color: '#6B5B95' },
  gold: { label: 'Gold', color: '#C99A3E' },
  cash: { label: 'Cash', color: '#8A8F98' },
  property: { label: 'Property', color: '#A4485E' },
  other: { label: 'Other', color: '#5B6B82' },
};

export const LOAN_TYPES = [
  { id: 'home', label: 'Home loan', icon: '🏠' },
  { id: 'car', label: 'Car loan', icon: '🚗' },
  { id: 'personal', label: 'Personal loan', icon: '💳' },
  { id: 'education', label: 'Education loan', icon: '🎓' },
  { id: 'card', label: 'Credit card', icon: '💳' },
  { id: 'gold', label: 'Gold loan', icon: '🪙' },
  { id: 'other', label: 'Other', icon: '📄' },
];

export interface Asset {
  id: string;
  type: string;
  name: string;
  invested: number;
  value: number;
  updated: string;
}

export interface Loan {
  id: string;
  type: string;
  name: string;
  outstanding: number;
  rate: number;
  emi: number;
}

export type SplitMethod = '503020' | 'first' | 'family' | 'aggressive' | 'six';

interface WealthState {
  assets: Asset[];
  loans: Loan[];
  salary: { net: number; method: SplitMethod };
  saveAsset: (a: Omit<Asset, 'id'> & { id?: string }) => void;
  removeAsset: (id: string) => void;
  saveLoan: (l: Omit<Loan, 'id'> & { id?: string }) => void;
  removeLoan: (id: string) => void;
  setSalary: (change: Partial<WealthState['salary']>) => void;
  importLegacy: (data: Partial<Pick<WealthState, 'assets' | 'loans' | 'salary'>>) => void;
}

const upsert = <T extends { id: string }>(list: T[], item: Omit<T, 'id'> & { id?: string }): T[] =>
  item.id
    ? list.map((x) => (x.id === item.id ? ({ ...x, ...item } as T) : x))
    : [...list, { ...item, id: crypto.randomUUID() } as T];

export const useWealthStore = create<WealthState>()(
  persist(
    (set) => ({
      assets: [],
      loans: [],
      salary: { net: 0, method: '503020' },
      saveAsset: (a) => set((s) => ({ assets: upsert(s.assets, a) })),
      removeAsset: (id) => set((s) => ({ assets: s.assets.filter((x) => x.id !== id) })),
      saveLoan: (l) => set((s) => ({ loans: upsert(s.loans, l) })),
      removeLoan: (id) => set((s) => ({ loans: s.loans.filter((x) => x.id !== id) })),
      setSalary: (change) => set((s) => ({ salary: { ...s.salary, ...change } })),
      importLegacy: (data) =>
        set((s) => ({
          assets: [
            ...s.assets,
            ...(data.assets ?? []).filter((a) => !s.assets.some((x) => x.id === a.id)),
          ],
          loans: [
            ...s.loans,
            ...(data.loans ?? []).filter((l) => !s.loans.some((x) => x.id === l.id)),
          ],
          salary: s.salary.net ? s.salary : (data.salary ?? s.salary),
        })),
    }),
    {
      name: 'daybook.wealth',
      version: 1,
      storage: createJSONStorage(() => idbStorage),
      partialize: ({ assets, loans, salary }) => ({ assets, loans, salary }),
    },
  ),
);

export const assetClassOf = (a: Asset): AssetClass =>
  ASSET_TYPES.find((t) => t.id === a.type)?.cls ?? 'other';

export function netWorth(assets: Asset[], loans: Loan[]) {
  const totalAssets = assets.reduce((s, a) => s + a.value, 0);
  const totalLoans = loans.reduce((s, l) => s + l.outstanding, 0);
  const byClass = new Map<AssetClass, number>();
  for (const a of assets)
    byClass.set(assetClassOf(a), (byClass.get(assetClassOf(a)) ?? 0) + a.value);
  return {
    totalAssets,
    totalLoans,
    net: totalAssets - totalLoans,
    byClass: [...byClass.entries()].sort((a, b) => b[1] - a[1]),
  };
}

const legacyWealth = z
  .object({
    assets: z
      .array(
        z
          .object({
            id: z.string(),
            type: z.string().optional(),
            name: z.string(),
            invested: z.number().optional(),
            value: z.number().optional(),
            updated: z.string().optional(),
          })
          .loose(),
      )
      .optional(),
    loans: z
      .array(
        z
          .object({
            id: z.string(),
            type: z.string().optional(),
            name: z.string(),
            outstanding: z.number().optional(),
            rate: z.number().optional(),
            emi: z.number().optional(),
          })
          .loose(),
      )
      .optional(),
    salary: z
      .object({ net: z.number().optional(), method: z.string().optional() })
      .loose()
      .optional(),
  })
  .loose();

const METHODS: SplitMethod[] = ['503020', 'first', 'family', 'aggressive', 'six'];

export function migrateLegacyWealth(raw: unknown) {
  const p = legacyWealth.safeParse(raw);
  if (!p.success) return {};
  const w = p.data;
  return {
    assets: (w.assets ?? []).map((a) => ({
      id: a.id,
      type: a.type ?? 'other',
      name: a.name,
      invested: a.invested ?? a.value ?? 0,
      value: a.value ?? a.invested ?? 0,
      updated: a.updated ?? '',
    })),
    loans: (w.loans ?? []).map((l) => ({
      id: l.id,
      type: l.type ?? 'other',
      name: l.name,
      outstanding: l.outstanding ?? 0,
      rate: l.rate ?? 0,
      emi: l.emi ?? 0,
    })),
    salary: w.salary?.net
      ? {
          net: w.salary.net,
          method: (METHODS.includes(w.salary.method as SplitMethod)
            ? w.salary.method
            : '503020') as SplitMethod,
        }
      : undefined,
  };
}
