import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { today } from '@/lib/date';
import { idbStorage } from '@/lib/storage/idbStorage';
import type { Habit, HabitLog } from './types';

export type NewHabit = Pick<Habit, 'name'> & Partial<Omit<Habit, 'id'>>;

interface HabitsState {
  habits: Habit[];
  log: HabitLog;
  addHabit: (input: NewHabit) => Habit;
  updateHabit: (id: string, change: Partial<Habit>) => void;
  removeHabit: (id: string) => void;
  /** Ticks a habit on or off for a day. Returns true if it is now done. */
  toggleHabit: (id: string, day?: string) => boolean;
  importAll: (habits: Habit[], log: HabitLog) => void;
  /** Puts habits in this order (drag to reorder). */
  reorderHabits: (ids: string[]) => void;
}

export const useHabitsStore = create<HabitsState>()(
  persist(
    (set, get) => ({
      habits: [],
      log: {},

      addHabit: (input) => {
        const habit: Habit = {
          icon: '✨',
          days: [0, 1, 2, 3, 4, 5, 6],
          created: today(),
          archived: false,
          ...input,
          name: input.name.trim(),
          id: crypto.randomUUID(),
        };
        set((s) => ({ habits: [...s.habits, habit] }));
        return habit;
      },

      updateHabit: (id, change) =>
        set((s) => ({ habits: s.habits.map((h) => (h.id === id ? { ...h, ...change } : h)) })),

      removeHabit: (id) =>
        set((s) => ({
          habits: s.habits.filter((h) => h.id !== id),
          log: Object.fromEntries(
            Object.entries(s.log)
              .map(([d, ids]) => [d, ids.filter((x) => x !== id)] as const)
              .filter(([, ids]) => ids.length > 0),
          ),
        })),

      toggleHabit: (id, day = today()) => {
        const habit = get().habits.find((h) => h.id === id);
        if (!habit) return false;
        const ids = get().log[day] ?? [];
        const done = !ids.includes(id);
        const nextIds = done ? [...ids, id] : ids.filter((x) => x !== id);
        const log = { ...get().log };
        if (nextIds.length) log[day] = nextIds;
        else delete log[day];
        // Logging a day before the habit existed moves its start back.
        const habits =
          done && day < habit.created
            ? get().habits.map((h) => (h.id === id ? { ...h, created: day } : h))
            : get().habits;
        set({ log, habits });
        return done;
      },

      reorderHabits: (ids) =>
        set((s) => ({
          habits: [
            ...ids.map((id) => s.habits.find((h) => h.id === id)!).filter(Boolean),
            ...s.habits.filter((h) => !ids.includes(h.id)),
          ],
        })),
      importAll: (habits, log) =>
        set((s) => {
          const existing = new Set(s.habits.map((h) => h.id));
          const merged = { ...s.log };
          for (const [d, ids] of Object.entries(log))
            merged[d] = [...new Set([...(merged[d] ?? []), ...ids])];
          return {
            habits: [...s.habits, ...habits.filter((h) => !existing.has(h.id))],
            log: merged,
          };
        }),
    }),
    {
      name: 'daybook.habits',
      version: 1,
      storage: createJSONStorage(() => idbStorage),
      partialize: ({ habits, log }) => ({ habits, log }),
    },
  ),
);
