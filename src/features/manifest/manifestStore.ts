import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { addDays } from '@/lib/date';
import { idbStorage } from '@/lib/storage/idbStorage';

/*
 * Manifest: affirmations to read, the 3-6-9 method (write a wish 3 times in the morning,
 * 6 in the afternoon, 9 at night), scripting (write about your dream day as if it already
 * happened) and three lines of gratitude a day.
 */

interface ManifestState {
  affirmations: string[];
  /** The wish written in the 3-6-9 method. */
  wish: string;
  /** Times written today: [morning, afternoon, night], by day. */
  sixNine: Record<string, [number, number, number]>;
  scripts: Record<string, string>;
  gratitude: Record<string, [string, string, string]>;
  setAffirmations: (list: string[]) => void;
  setWish: (wish: string) => void;
  write369: (day: string, slot: 0 | 1 | 2) => void;
  setScript: (day: string, text: string) => void;
  setGratitude: (day: string, index: number, text: string) => void;
}

export const SIX_NINE = [
  { label: 'Morning', times: 3 },
  { label: 'Afternoon', times: 6 },
  { label: 'Night', times: 9 },
] as const;

export const useManifest = create<ManifestState>()(
  persist(
    (set) => ({
      affirmations: [
        'I am becoming the person I want to be, one day at a time.',
        'Money flows to me because I create value.',
        'I keep the promises I make to myself.',
        'My body is strong and I look after it.',
        'I am calm, focused and in charge of my day.',
        'Good things are coming to me and my family.',
      ],
      wish: '',
      sixNine: {},
      scripts: {},
      gratitude: {},
      setAffirmations: (affirmations) => set({ affirmations }),
      setWish: (wish) => set({ wish }),
      write369: (day, slot) =>
        set((s) => {
          const cur = s.sixNine[day] ?? [0, 0, 0];
          const next = [...cur] as [number, number, number];
          next[slot] = Math.min(SIX_NINE[slot].times, next[slot] + 1);
          return { sixNine: { ...s.sixNine, [day]: next } };
        }),
      setScript: (day, text) => set((s) => ({ scripts: { ...s.scripts, [day]: text } })),
      setGratitude: (day, index, text) =>
        set((s) => {
          const cur = [...(s.gratitude[day] ?? ['', '', ''])] as [string, string, string];
          cur[index] = text;
          return { gratitude: { ...s.gratitude, [day]: cur } };
        }),
    }),
    {
      name: 'daybook.manifest',
      version: 1,
      storage: createJSONStorage(() => idbStorage),
      partialize: ({ affirmations, wish, sixNine, scripts, gratitude }) => ({
        affirmations,
        wish,
        sixNine,
        scripts,
        gratitude,
      }),
    },
  ),
);

export const sixNineDone = (c?: [number, number, number]) =>
  !!c && c[0] >= 3 && c[1] >= 6 && c[2] >= 9;

/** Days in a row, ending today or yesterday, where all 18 writings were done. */
export function sixNineStreak(all: Record<string, [number, number, number]>, day: string) {
  let d = sixNineDone(all[day]) ? day : addDays(day, -1);
  let n = 0;
  while (sixNineDone(all[d])) {
    n++;
    d = addDays(d, -1);
  }
  return n;
}

/** The same affirmation all day, a new one tomorrow. */
export const affirmationFor = (list: string[], day: string) =>
  list.length ? list[Number(day.replaceAll('-', '')) % list.length] : '';
