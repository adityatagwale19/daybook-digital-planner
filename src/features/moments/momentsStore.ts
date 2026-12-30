import { createCollection } from '@/lib/storage/createCollection';
import { daysBetween } from '@/lib/date';

export interface Countdown {
  id: string;
  title: string;
  /** YYYY-MM-DD */
  date: string;
  emoji: string;
}

/** A letter to your future self. It stays sealed (hidden) until its opening day. */
export interface Capsule {
  id: string;
  letter: string;
  /** YYYY-MM-DD */
  opens: string;
  written: string;
}

export const useCountdowns = createCollection<Countdown>('countdowns');
export const useCapsules = createCollection<Capsule>('capsules');

/** Days from `from` until the countdown. Negative once it has passed. */
export const daysUntil = (c: Countdown, from: string) => daysBetween(from, c.date);

export const isOpen = (c: Capsule, day: string) => day >= c.opens;

/** Upcoming countdowns, soonest first. */
export const upcoming = (items: Countdown[], day: string) =>
  items.filter((c) => c.date >= day).sort((a, b) => a.date.localeCompare(b.date));
