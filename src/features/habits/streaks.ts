import { addDays, dayOfWeek, today } from '@/lib/date';
import type { Habit, HabitLog } from './types';

/** How far back streaks look. About eight years. */
const MAX_DAYS = 3000;

export const isPlanned = (h: Habit, day: string) =>
  day >= h.created && h.days.includes(dayOfWeek(day));

export const isDone = (log: HabitLog, h: Habit, day: string) => (log[day] ?? []).includes(h.id);

/** Monday of the week a day falls in, used to give one rest pass per week. */
const weekOf = (d: string) => addDays(d, -((dayOfWeek(d) + 6) % 7));

/**
 * Planned days in a row that were done, counting back from today.
 * If today is planned but not done yet, the streak is still alive and counts from yesterday.
 * With `forgive`, one missed planned day per week is skipped instead of ending the streak
 * (a "rest pass"). It does not add to the count.
 */
export function currentStreak(h: Habit, log: HabitLog, day = today(), forgive = false): number {
  let d = day;
  if (isPlanned(h, d) && !isDone(log, h, d)) d = addDays(d, -1);
  let n = 0;
  const used = new Set<string>();
  for (let k = 0; k < MAX_DAYS && d >= h.created; k++, d = addDays(d, -1)) {
    if (!h.days.includes(dayOfWeek(d))) continue;
    if (isDone(log, h, d)) n++;
    else if (forgive && n > 0 && !used.has(weekOf(d))) used.add(weekOf(d));
    else break;
  }
  return n;
}

/** True when a rest pass is keeping this habit's streak alive this week. */
export function restPassUsed(h: Habit, log: HabitLog, day = today()): boolean {
  return currentStreak(h, log, day, true) > currentStreak(h, log, day, false);
}

export function bestStreak(h: Habit, log: HabitLog, day = today()): number {
  let best = 0;
  let run = 0;
  for (let d = h.created, k = 0; d <= day && k < MAX_DAYS; d = addDays(d, 1), k++) {
    if (!h.days.includes(dayOfWeek(d))) continue;
    if (isDone(log, h, d)) best = Math.max(best, ++run);
    else if (d < day) run = 0;
  }
  return best;
}

/**
 * "Never miss twice": the last planned day was missed and today isn't done yet.
 * Used to nudge gently before a streak breaks for good.
 */
export function missedLastTime(h: Habit, log: HabitLog, day = today()): boolean {
  if (!isPlanned(h, day) || isDone(log, h, day)) return false;
  let d = addDays(day, -1);
  for (let k = 0; k < 7; k++, d = addDays(d, -1)) {
    if (d < h.created) return false;
    if (h.days.includes(dayOfWeek(d))) return !isDone(log, h, d);
  }
  return false;
}

/** Share of planned days done in the last `days` days, 0 to 1. */
export function completionRate(h: Habit, log: HabitLog, days = 30, day = today()): number {
  let planned = 0;
  let done = 0;
  for (let i = 0; i < days; i++) {
    const d = addDays(day, -i);
    if (!isPlanned(h, d)) continue;
    // Today only counts once it's done, so an unfinished morning doesn't lower the rate.
    if (d === day && !isDone(log, h, d)) continue;
    planned++;
    if (isDone(log, h, d)) done++;
  }
  return planned ? done / planned : 0;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function daysLabel(days: number[]): string {
  const key = [...days].sort().join('');
  if (key === '0123456') return 'Every day';
  if (key === '12345') return 'Weekdays';
  if (key === '06') return 'Weekends';
  return [1, 2, 3, 4, 5, 6, 0]
    .filter((d) => days.includes(d))
    .map((d) => WEEKDAYS[d])
    .join(', ');
}
