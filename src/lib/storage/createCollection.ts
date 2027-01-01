import { useSyncExternalStore } from 'react';
import { create, type StoreApi, type UseBoundStore } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { idbStorage } from './idbStorage';

export interface Collection<T extends { id: string }> {
  items: T[];
  /** Adds an item (no id) or updates one (with id). Returns the saved item. */
  save: (item: Omit<T, 'id'> & { id?: string }) => T;
  remove: (id: string) => void;
  /** Applies a change to one item. */
  patch: (id: string, change: Partial<T>) => void;
  addMany: (items: T[]) => void;
  /** Puts the items in this order of ids (drag to reorder). */
  reorder: (ids: string[]) => void;
}

/**
 * A saved list of things (lists, meetings, courses...). Most pages only need
 * add, edit and delete, so they share this instead of writing their own store.
 */
export function createCollection<T extends { id: string }>(name: string) {
  return create<Collection<T>>()(
    persist(
      (set, get) => ({
        items: [],
        save: ({ id, ...fields }) => {
          if (id) {
            set((s) => ({
              items: s.items.map((x) => (x.id === id ? ({ ...x, ...fields } as T) : x)),
            }));
            return get().items.find((x) => x.id === id)!;
          }
          const item = { ...fields, id: crypto.randomUUID() } as T;
          set((s) => ({ items: [...s.items, item] }));
          return item;
        },
        remove: (id) => set((s) => ({ items: s.items.filter((x) => x.id !== id) })),
        patch: (id, change) =>
          set((s) => ({ items: s.items.map((x) => (x.id === id ? { ...x, ...change } : x)) })),
        reorder: (ids) =>
          set((s) => {
            const byId = new Map(s.items.map((x) => [x.id, x]));
            const moved = ids.map((id) => byId.get(id)).filter((x): x is T => !!x);
            const rest = s.items.filter((x) => !ids.includes(x.id));
            return { items: [...moved, ...rest] };
          }),
        addMany: (items) =>
          set((s) => {
            const ids = new Set(s.items.map((x) => x.id));
            return { items: [...s.items, ...items.filter((x) => !ids.has(x.id))] };
          }),
      }),
      {
        name: `daybook.${name}`,
        version: 1,
        storage: createJSONStorage(() => idbStorage),
        partialize: ({ items }) => ({ items }),
      },
    ),
  );
}

type PersistedStore = UseBoundStore<StoreApi<unknown>> & {
  persist: { hasHydrated: () => boolean; onFinishHydration: (fn: () => void) => () => void };
};

/**
 * True once a store has loaded from IndexedDB. Pages that load later use this
 * so nobody can edit (and then lose) data before it has arrived.
 */
export function useStoreReady(store: PersistedStore): boolean {
  // Subscribing this way never misses the moment saved data finishes loading.
  return useSyncExternalStore(
    (onChange) => store.persist.onFinishHydration(onChange),
    () => store.persist.hasHydrated(),
  );
}
