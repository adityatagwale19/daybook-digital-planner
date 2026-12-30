import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { idbStorage } from '@/lib/storage/idbStorage';

export interface Change {
  id: string;
  from: string;
  to: string;
  done: boolean;
}

interface AboutMeState {
  identity: string;
  values: string[];
  changes: Change[];
  affirmations: string[];
  update: (change: Partial<Omit<AboutMeState, 'update'>>) => void;
}

export const VALUE_IDEAS = [
  'Family',
  'Health',
  'Honesty',
  'Growth',
  'Freedom',
  'Kindness',
  'Discipline',
  'Creativity',
  'Courage',
  'Gratitude',
  'Learning',
  'Faith',
  'Service',
  'Calm',
];

export const useAboutMe = create<AboutMeState>()(
  persist(
    (set) => ({
      identity: '',
      values: [],
      changes: [],
      affirmations: [],
      update: (change) => set(change),
    }),
    {
      name: 'daybook.aboutme',
      version: 1,
      storage: createJSONStorage(() => idbStorage),
      partialize: ({ identity, values, changes, affirmations }) => ({
        identity,
        values,
        changes,
        affirmations,
      }),
    },
  ),
);
