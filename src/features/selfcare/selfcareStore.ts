import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { idbStorage } from '@/lib/storage/idbStorage';

/*
 * Self-care: routines you tick through (morning, night, hair day…) and the products you use.
 * Ticks are kept per day, so every routine starts fresh tomorrow.
 */

export interface Step {
  id: string;
  text: string;
}

export interface Routine {
  id: string;
  name: string;
  emoji: string;
  steps: Step[];
}

export const PRODUCT_KINDS = ['Skin', 'Hair', 'Body', 'Teeth', 'Other'] as const;
export type ProductKind = (typeof PRODUCT_KINDS)[number];

export interface Product {
  id: string;
  name: string;
  kind: ProductKind;
  toBuy: boolean;
}

interface SelfCareState {
  routines: Routine[];
  products: Product[];
  /** Step ids ticked, by day (YYYY-MM-DD). */
  ticks: Record<string, string[]>;
  toggleStep: (day: string, stepId: string) => void;
  addRoutine: (name: string, emoji: string) => void;
  removeRoutine: (id: string) => void;
  addStep: (routineId: string, text: string) => void;
  removeStep: (routineId: string, stepId: string) => void;
  setSteps: (routineId: string, steps: Step[]) => void;
  saveProduct: (p: Omit<Product, 'id'> & { id?: string }) => void;
  removeProduct: (id: string) => void;
}

const id = () => crypto.randomUUID();
const routine = (name: string, emoji: string, steps: string[]): Routine => ({
  id: id(),
  name,
  emoji,
  steps: steps.map((text) => ({ id: id(), text })),
});

export const STARTER_ROUTINES = () => [
  routine('Morning', '🌅', [
    'Drink a glass of water',
    'Wash face',
    'Moisturise',
    'Sunscreen',
    'Stretch 5 min',
  ]),
  routine('Night', '🌙', [
    'Cleanse',
    'Moisturise',
    'Brush and floss',
    'No screens for 30 min',
    'Write one line in the diary',
  ]),
  routine('Hair day', '💆', ['Oil massage', 'Wash', 'Condition', 'Air dry']),
];

export const useSelfCare = create<SelfCareState>()(
  persist(
    (set) => ({
      routines: STARTER_ROUTINES(),
      products: [],
      ticks: {},
      toggleStep: (day, stepId) =>
        set((s) => {
          const list = s.ticks[day] ?? [];
          const next = list.includes(stepId) ? list.filter((x) => x !== stepId) : [...list, stepId];
          return { ticks: { ...s.ticks, [day]: next } };
        }),
      addRoutine: (name, emoji) =>
        set((s) => ({ routines: [...s.routines, routine(name, emoji, [])] })),
      removeRoutine: (rid) => set((s) => ({ routines: s.routines.filter((r) => r.id !== rid) })),
      addStep: (rid, text) =>
        set((s) => ({
          routines: s.routines.map((r) =>
            r.id === rid ? { ...r, steps: [...r.steps, { id: id(), text }] } : r,
          ),
        })),
      removeStep: (rid, sid) =>
        set((s) => ({
          routines: s.routines.map((r) =>
            r.id === rid ? { ...r, steps: r.steps.filter((x) => x.id !== sid) } : r,
          ),
        })),
      setSteps: (rid, steps) =>
        set((s) => ({ routines: s.routines.map((r) => (r.id === rid ? { ...r, steps } : r)) })),
      saveProduct: ({ id: pid, ...fields }) =>
        set((s) =>
          pid
            ? { products: s.products.map((p) => (p.id === pid ? { ...p, ...fields } : p)) }
            : { products: [...s.products, { ...fields, id: id() }] },
        ),
      removeProduct: (pid) => set((s) => ({ products: s.products.filter((p) => p.id !== pid) })),
    }),
    {
      name: 'daybook.selfcare',
      version: 1,
      storage: createJSONStorage(() => idbStorage),
      partialize: ({ routines, products, ticks }) => ({ routines, products, ticks }),
    },
  ),
);

/** How many steps of a routine are ticked on a day. */
export const routineDone = (r: Routine, ticks: string[] = []) =>
  r.steps.filter((x) => ticks.includes(x.id)).length;
