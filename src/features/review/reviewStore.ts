import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { idbStorage } from '@/lib/storage/idbStorage';

export interface WeekReview {
  wins: string;
  blockers: string;
  priorities: string[];
  done: boolean;
}

interface ReviewState {
  weeks: Record<string, WeekReview>;
  update: (monday: string, change: Partial<WeekReview>) => void;
}

export const emptyReview = (): WeekReview => ({
  wins: '',
  blockers: '',
  priorities: ['', '', ''],
  done: false,
});

export const useReviews = create<ReviewState>()(
  persist(
    (set) => ({
      weeks: {},
      update: (monday, change) =>
        set((s) => ({
          weeks: { ...s.weeks, [monday]: { ...emptyReview(), ...s.weeks[monday], ...change } },
        })),
    }),
    {
      name: 'daybook.reviews',
      version: 1,
      storage: createJSONStorage(() => idbStorage),
      partialize: ({ weeks }) => ({ weeks }),
    },
  ),
);
