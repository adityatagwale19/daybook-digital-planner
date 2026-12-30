import { createCollection } from '@/lib/storage/createCollection';

/** A subject, course or book broken into parts you tick off. */
export interface Tracker {
  id: string;
  title: string;
  /** Exam date, or the day you want to finish by. */
  due: string;
  link: string;
  notes: string;
  parts: { id: string; title: string; done: boolean }[];
  created: number;
}

export const useSubjects = createCollection<Tracker>('study');
export const useCourses = createCollection<Tracker>('courses');

export const trackerProgress = (t: Tracker) =>
  t.parts.length ? t.parts.filter((p) => p.done).length / t.parts.length : 0;

export function partsFromLines(lines: string[], existing: Tracker['parts']): Tracker['parts'] {
  return lines
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 200)
    .map(
      (title) =>
        existing.find((p) => p.title === title) ?? { id: crypto.randomUUID(), title, done: false },
    );
}

/**
 * Parts left divided by days left: how many to finish each day to be ready in time.
 * Returns null when there is no date or nothing left.
 */
export function perDay(t: Tracker, daysLeft: number): number | null {
  const left = t.parts.filter((p) => !p.done).length;
  if (!t.due || left === 0 || daysLeft <= 0) return null;
  return Math.ceil(left / daysLeft);
}
