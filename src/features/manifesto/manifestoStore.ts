import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { addDays } from '@/lib/date';
import { idbStorage } from '@/lib/storage/idbStorage';

/*
 * My manifesto: the promises you make to yourself, read every morning until you know them by
 * heart. Reading marks the day; practice rounds help you memorise it line by line.
 */

export interface Manifesto {
  title: string;
  lines: string[];
  /** A short motto under the lines, like "Learn. Build. Share. Earn. Explore." */
  motto: string;
  closing: string;
}

export const DEFAULT_MANIFESTO: Manifesto = {
  title: '2027 — The Year I Build My Own Opportunities.',
  lines: [
    'I will not limit myself to one identity.',
    'I will explore, experiment and discover what I genuinely enjoy.',
    'I will learn skills that solve real problems.',
    'I will build more than I consume.',
    'I will turn my knowledge into practical work and practical work into value.',
    'I will document my journey and share what I learn.',
    'I will become a better communicator, writer and speaker.',
    'I will learn to sell my abilities, not just develop them.',
    'I will use AI as a tool to multiply my capabilities, not replace my thinking.',
    'I will respect my commitments while building something of my own.',
    'I will manage my money wisely and create multiple opportunities for the future.',
    'I will not measure my progress against someone else’s timeline.',
    'I will stay curious, disciplined and consistent.',
    'I will make time for health, family, friendships and experiences.',
    'I will not wait until I feel ready. I will start, learn and improve.',
  ],
  motto: 'Learn. Build. Share. Earn. Explore.',
  closing: 'Create value. Create freedom. Create your identity.',
};

interface ManifestoState extends Manifesto {
  /** Days the manifesto was read, YYYY-MM-DD. */
  reads: string[];
  /** Lines you can say without looking, by line index: how many times in a row you got it right. */
  known: Record<number, number>;
  update: (m: Partial<Manifesto>) => void;
  markRead: (day: string) => void;
  practise: (line: number, right: boolean) => void;
  reset: () => void;
}

export const useManifesto = create<ManifestoState>()(
  persist(
    (set) => ({
      ...DEFAULT_MANIFESTO,
      reads: [],
      known: {},
      update: (m) => set(m.lines ? { ...m, known: {} } : m),
      markRead: (day) => set((s) => (s.reads.includes(day) ? s : { reads: [...s.reads, day] })),
      practise: (line, right) =>
        set((s) => ({ known: { ...s.known, [line]: right ? (s.known[line] ?? 0) + 1 : 0 } })),
      reset: () => set({ ...DEFAULT_MANIFESTO, known: {} }),
    }),
    {
      name: 'daybook.manifesto',
      version: 1,
      storage: createJSONStorage(() => idbStorage),
      partialize: ({ title, lines, motto, closing, reads, known }) => ({
        title,
        lines,
        motto,
        closing,
        reads,
        known,
      }),
    },
  ),
);

/** Days in a row the manifesto was read, ending today (or yesterday, if today isn't done yet). */
export function readStreak(reads: string[], today: string) {
  const set = new Set(reads);
  let day = set.has(today) ? today : addDays(today, -1);
  let n = 0;
  while (set.has(day)) {
    n++;
    day = addDays(day, -1);
  }
  return n;
}

/** A line counts as memorised after you recall it right 3 times in a row. */
export const MEMORISED = 3;
export const memorisedCount = (known: Record<number, number>, lines: number) =>
  Array.from({ length: lines }, (_, i) => i).filter((i) => (known[i] ?? 0) >= MEMORISED).length;

/** Each word shown only by its first letter, to test recall: "I will build" → "I w___ b____". */
export const firstLetters = (line: string) =>
  line.replace(
    /(\p{L})(\p{L}+)/gu,
    (_, a: string, rest: string) => a + '_'.repeat(Math.min(rest.length, 6)),
  );

/** Hides the longest word of a line for a fill-the-gap round. */
export function gap(line: string) {
  const words = line.match(/\p{L}[\p{L}’']*/gu) ?? [];
  const word = words.reduce((a, b) => (b.length > a.length ? b : a), '');
  const at = line.indexOf(word);
  return { before: line.slice(0, at), word, after: line.slice(at + word.length) };
}

/** Lenient comparison for typed answers: ignores case, spaces and punctuation. */
export const sameWord = (a: string, b: string) =>
  a.toLowerCase().replace(/[^\p{L}]/gu, '') === b.toLowerCase().replace(/[^\p{L}]/gu, '');
