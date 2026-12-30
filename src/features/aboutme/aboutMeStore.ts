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
  /** What I'm reading, watching, listening to and learning right now. */
  currently: Record<string, string>;
  update: (change: Partial<Omit<AboutMeState, 'update'>>) => void;
}

export const CURRENTLY = [
  { key: 'reading', label: '📖 Reading' },
  { key: 'watching', label: '🎬 Watching' },
  { key: 'listening', label: '🎧 Listening to' },
  { key: 'learning', label: '🧠 Learning' },
  { key: 'loving', label: '💛 Loving' },
];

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
      currently: {},
      update: (change) => set(change),
    }),
    {
      name: 'daybook.aboutme',
      version: 1,
      merge: (persisted, current) => ({ ...current, ...(persisted as object) }),
      storage: createJSONStorage(() => idbStorage),
      partialize: ({ identity, values, changes, affirmations, currently }) => ({
        currently,
        identity,
        values,
        changes,
        affirmations,
      }),
    },
  ),
);
