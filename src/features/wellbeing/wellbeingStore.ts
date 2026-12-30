import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { idbStorage } from '@/lib/storage/idbStorage';

export interface DayLog {
  /** Glasses of water. */
  water: number;
  /** 1 (drained) to 5 (full of energy). */
  energy: number | null;
  /** Hours slept last night. */
  sleep: number | null;
  /** One line for how you want today to go. */
  intention: string;
}

export type SceneMode = 'auto' | 'dawn' | 'day' | 'dusk' | 'night';

interface WellbeingState {
  days: Record<string, DayLog>;
  waterGoal: number;
  sceneMode: SceneMode;
  /** "Forgive a missed day": one missed habit day a week doesn't break a streak. */
  restPasses: boolean;
  /** Books to finish this year. */
  readingGoal: number;
  updateDay: (day: string, change: Partial<DayLog>) => void;
  setPrefs: (
    change: Partial<Pick<WellbeingState, 'waterGoal' | 'sceneMode' | 'restPasses' | 'readingGoal'>>,
  ) => void;
}

export const emptyDay = (): DayLog => ({ water: 0, energy: null, sleep: null, intention: '' });

export const useWellbeing = create<WellbeingState>()(
  persist(
    (set) => ({
      days: {},
      waterGoal: 8,
      sceneMode: 'auto',
      restPasses: true,
      readingGoal: 12,
      updateDay: (day, change) =>
        set((s) => ({ days: { ...s.days, [day]: { ...emptyDay(), ...s.days[day], ...change } } })),
      setPrefs: (change) => set(change),
    }),
    {
      name: 'daybook.wellbeing',
      version: 1,
      storage: createJSONStorage(() => idbStorage),
      merge: (persisted, current) => ({ ...current, ...(persisted as object) }),
      partialize: ({ days, waterGoal, sceneMode, restPasses, readingGoal }) => ({
        days,
        waterGoal,
        sceneMode,
        restPasses,
        readingGoal,
      }),
    },
  ),
);

export const dayLog = (days: Record<string, DayLog>, day: string) => ({
  ...emptyDay(),
  ...days[day],
});

export const ENERGY = ['Drained', 'Low', 'Okay', 'Good', 'Charged'];
