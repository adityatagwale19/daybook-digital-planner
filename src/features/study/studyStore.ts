import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { addDays } from '@/lib/date';
import { idbStorage } from '@/lib/storage/idbStorage';

/*
 * Study tools for students: a weekly timetable, assignments, flashcards with spaced revision
 * (Leitner boxes) and grades with SGPA/CGPA. Subjects and syllabus stay on the Syllabus tab.
 */

export interface ClassSlot {
  id: string;
  subject: string;
  /** 0 = Monday … 6 = Sunday */
  day: number;
  start: string;
  end: string;
  room: string;
}

export interface Assignment {
  id: string;
  title: string;
  subject: string;
  due: string;
  status: 'todo' | 'doing' | 'done';
}

export interface Card {
  id: string;
  q: string;
  a: string;
  /** Leitner box 1–5. */
  box: number;
  /** Next review day, YYYY-MM-DD. */
  next: string;
}

export interface Deck {
  id: string;
  name: string;
  cards: Card[];
}

export interface Semester {
  id: string;
  name: string;
  subjects: { id: string; name: string; credits: number; grade: string }[];
}

export type Scale = 10 | 4;

export const SUBJECT_COLORS = [
  '#3D6FB4',
  '#4F7A5A',
  '#A4485E',
  '#C99A3E',
  '#6B5B95',
  '#14808A',
  '#E0652B',
  '#5B6B82',
];
/** Days to wait after a right answer, by box. */
export const BOX_DAYS = [0, 1, 2, 4, 8, 16];
export const GRADES: Record<Scale, [string, number][]> = {
  10: [
    ['O', 10],
    ['A+', 9],
    ['A', 8],
    ['B+', 7],
    ['B', 6],
    ['C', 5],
    ['P', 4],
    ['F', 0],
  ],
  4: [
    ['A', 4],
    ['A-', 3.7],
    ['B+', 3.3],
    ['B', 3],
    ['B-', 2.7],
    ['C+', 2.3],
    ['C', 2],
    ['D', 1],
    ['F', 0],
  ],
};

const id = () => crypto.randomUUID();

/** A card after you answer it: right moves it up a box and waits longer, wrong goes back to box 1. */
export function review(c: Card, right: boolean, today: string): Card {
  const box = right ? Math.min(5, c.box + 1) : 1;
  return { ...c, box, next: addDays(today, right ? BOX_DAYS[box] : 0) };
}

export const dueCards = (d: Deck, today: string) => d.cards.filter((c) => c.next <= today);

/** Grade point average: credits × points over total credits. Subjects without a grade don't count. */
export function gpa(subjects: Semester['subjects'], scale: Scale) {
  const points = new Map(GRADES[scale]);
  let credits = 0;
  let sum = 0;
  for (const s of subjects) {
    const p = points.get(s.grade);
    if (p === undefined || !s.credits) continue;
    credits += s.credits;
    sum += p * s.credits;
  }
  return credits ? sum / credits : null;
}

export const cgpa = (sems: Semester[], scale: Scale) =>
  gpa(
    sems.flatMap((s) => s.subjects),
    scale,
  );

/** Each subject gets the same colour everywhere, in the order it first appears. */
export function colorOf(subject: string, all: string[]) {
  const i = all.indexOf(subject);
  return i >= 0 ? SUBJECT_COLORS[i % SUBJECT_COLORS.length] : '#8A8F98';
}

interface StudyState {
  classes: ClassSlot[];
  assignments: Assignment[];
  decks: Deck[];
  sems: Semester[];
  scale: Scale;
  saveClass: (c: Omit<ClassSlot, 'id'> & { id?: string }) => void;
  removeClass: (id: string) => void;
  saveAssignment: (a: Omit<Assignment, 'id'> & { id?: string }) => void;
  removeAssignment: (id: string) => void;
  addDeck: (name: string) => string;
  removeDeck: (id: string) => void;
  addCards: (deckId: string, cards: { q: string; a: string }[], today: string) => void;
  answer: (deckId: string, cardId: string, right: boolean, today: string) => void;
  removeCard: (deckId: string, cardId: string) => void;
  saveSem: (s: Omit<Semester, 'id'> & { id?: string }) => void;
  removeSem: (id: string) => void;
  setScale: (s: Scale) => void;
}

const upsert = <T extends { id: string }>(list: T[], item: Omit<T, 'id'> & { id?: string }): T[] =>
  item.id
    ? list.map((x) => (x.id === item.id ? ({ ...x, ...item } as T) : x))
    : [...list, { ...item, id: id() } as T];

export const useStudy = create<StudyState>()(
  persist(
    (set) => ({
      classes: [],
      assignments: [],
      decks: [],
      sems: [],
      scale: 10,
      saveClass: (c) => set((s) => ({ classes: upsert(s.classes, c) })),
      removeClass: (cid) => set((s) => ({ classes: s.classes.filter((x) => x.id !== cid) })),
      saveAssignment: (a) => set((s) => ({ assignments: upsert(s.assignments, a) })),
      removeAssignment: (aid) =>
        set((s) => ({ assignments: s.assignments.filter((x) => x.id !== aid) })),
      addDeck: (name) => {
        const d = { id: id(), name, cards: [] };
        set((s) => ({ decks: [...s.decks, d] }));
        return d.id;
      },
      removeDeck: (did) => set((s) => ({ decks: s.decks.filter((d) => d.id !== did) })),
      addCards: (deckId, cards, today) =>
        set((s) => ({
          decks: s.decks.map((d) =>
            d.id === deckId
              ? {
                  ...d,
                  cards: [
                    ...d.cards,
                    ...cards.map((c) => ({ ...c, id: id(), box: 1, next: today })),
                  ],
                }
              : d,
          ),
        })),
      answer: (deckId, cardId, right, today) =>
        set((s) => ({
          decks: s.decks.map((d) =>
            d.id === deckId
              ? { ...d, cards: d.cards.map((c) => (c.id === cardId ? review(c, right, today) : c)) }
              : d,
          ),
        })),
      removeCard: (deckId, cardId) =>
        set((s) => ({
          decks: s.decks.map((d) =>
            d.id === deckId ? { ...d, cards: d.cards.filter((c) => c.id !== cardId) } : d,
          ),
        })),
      saveSem: (sem) => set((s) => ({ sems: upsert(s.sems, sem) })),
      removeSem: (sid) => set((s) => ({ sems: s.sems.filter((x) => x.id !== sid) })),
      setScale: (scale) => set({ scale }),
    }),
    {
      name: 'daybook.study',
      version: 1,
      storage: createJSONStorage(() => idbStorage),
      partialize: ({ classes, assignments, decks, sems, scale }) => ({
        classes,
        assignments,
        decks,
        sems,
        scale,
      }),
    },
  ),
);

/** "Question | answer" or "Question - answer", one per line. */
export const parseCards = (text: string) =>
  text
    .split('\n')
    .map((l) => l.split(/\s+[|–-]\s+|\t/))
    .filter((p) => p.length >= 2 && p[0].trim() && p[1].trim())
    .map(([q, ...a]) => ({ q: q.trim(), a: a.join(' - ').trim() }));
