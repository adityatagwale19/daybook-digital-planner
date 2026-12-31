import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { idbStorage } from '@/lib/storage/idbStorage';
import type { PlanGrid } from './planGrid';

export interface BingoCell {
  text: string;
  done: boolean;
}

export interface YearPlan {
  word: string;
  /** Answers to the reset prompts, by prompt index. */
  answers: Record<number, string>;
  bingo: BingoCell[];
  /** Life area name → score 1 to 10. */
  wheel: Record<string, number>;
  /** The 9×9 year plan grid, once started. */
  grid?: PlanGrid;
}

interface YearState {
  years: Record<number, YearPlan>;
  brainDump: string;
  updateYear: (year: number, change: Partial<YearPlan>) => void;
  setBrainDump: (text: string) => void;
}

export const LIFE_AREAS = [
  'Health',
  'Mind',
  'Family',
  'Friends',
  'Career',
  'Money',
  'Learning',
  'Fun',
];

/** Look back first, then look ahead. Kept short so people actually finish it. */
export const RESET_PROMPTS = [
  { back: true, q: 'What are you most proud of this year?' },
  { back: true, q: 'What was the hardest moment, and what did it teach you?' },
  { back: true, q: 'Who helped you the most? Have you thanked them?' },
  { back: true, q: 'What do you want to leave behind?' },
  { back: false, q: 'How do you want next year to feel?' },
  { back: false, q: 'Three things you will do for your health.' },
  { back: false, q: 'One habit to start and one to stop.' },
  { back: false, q: 'What does an ideal ordinary day look like?' },
  { back: false, q: 'A letter to yourself on 31 December. What do you hope to read?' },
];

export const BINGO_IDEAS = [
  'Read 12 books',
  'Visit a new state',
  'Learn to cook a new dish',
  'Save an emergency fund',
  'Run 5 km',
  'Wake up early for 30 days',
  'Digital detox weekend',
  'Call grandparents every week',
  'Start a side project',
  'Watch a sunrise',
  'Try a new sport',
  'Plant something',
  'FREE',
  'Write in the diary 100 days',
  'Take a solo trip',
  'Learn a new skill online',
  'Declutter the house',
  'Volunteer once',
  'No sugar for a month',
  'Go on a trek',
  'Finish a course',
  'Make a new friend',
  'Donate blood',
  'Cook for the family',
  'Say yes to something scary',
];

export const emptyYear = (): YearPlan => ({
  word: '',
  answers: {},
  bingo: BINGO_IDEAS.map((text) => ({ text, done: text === 'FREE' })),
  wheel: {},
});

export const useYearStore = create<YearState>()(
  persist(
    (set) => ({
      years: {},
      brainDump: '',
      updateYear: (year, change) =>
        set((s) => ({
          years: { ...s.years, [year]: { ...(s.years[year] ?? emptyYear()), ...change } },
        })),
      setBrainDump: (brainDump) => set({ brainDump }),
    }),
    {
      name: 'daybook.year',
      version: 1,
      storage: createJSONStorage(() => idbStorage),
      partialize: ({ years, brainDump }) => ({ years, brainDump }),
    },
  ),
);

/** Rows, columns and the two diagonals of a 5×5 card that are fully done. */
export function bingoLines(cells: BingoCell[]): number {
  const done = (i: number) => cells[i]?.done ?? false;
  const lines: number[][] = [];
  for (let r = 0; r < 5; r++) lines.push([0, 1, 2, 3, 4].map((c) => r * 5 + c));
  for (let c = 0; c < 5; c++) lines.push([0, 1, 2, 3, 4].map((r) => r * 5 + c));
  lines.push([0, 6, 12, 18, 24], [4, 8, 12, 16, 20]);
  return lines.filter((l) => l.every(done)).length;
}

/** All days of a year as YYYY-MM-DD, grouped by month. */
export function monthsOf(year: number): string[][] {
  return Array.from({ length: 12 }, (_, m) => {
    const days = new Date(year, m + 1, 0).getDate();
    return Array.from(
      { length: days },
      (_, d) => `${year}-${String(m + 1).padStart(2, '0')}-${String(d + 1).padStart(2, '0')}`,
    );
  });
}

/** Lines of a brain dump that still have text, trimmed and without bullet marks. */
export const dumpLines = (text: string) =>
  text
    .split('\n')
    .map((l) => l.replace(/^\s*[-*•]\s*/, '').trim())
    .filter(Boolean);
