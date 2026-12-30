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
  updateDay: (day: string, change: Partial<DayLog>) => void;
  setPrefs: (
    change: Partial<Pick<WellbeingState, 'waterGoal' | 'sceneMode' | 'restPasses'>>,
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
      updateDay: (day, change) =>
        set((s) => ({ days: { ...s.days, [day]: { ...emptyDay(), ...s.days[day], ...change } } })),
      setPrefs: (change) => set(change),
    }),
    {
      name: 'daybook.wellbeing',
      version: 1,
      storage: createJSONStorage(() => idbStorage),
      partialize: ({ days, waterGoal, sceneMode, restPasses }) => ({
        days,
        waterGoal,
        sceneMode,
        restPasses,
      }),
    },
  ),
);

export const dayLog = (days: Record<string, DayLog>, day: string) => ({
  ...emptyDay(),
  ...days[day],
});

export const ENERGY = ['Drained', 'Low', 'Okay', 'Good', 'Charged'];
