import { addDays, dayOfWeek, toYmd, weekStart } from '@/lib/date';
import type { DiaryEntry } from '@/features/diary/diaryStore';
import { isDone, isPlanned } from '@/features/habits/streaks';
import type { Habit, HabitLog } from '@/features/habits/types';
import type { Transaction } from '@/features/money/moneyStore';
import type { Task } from '@/features/tasks/types';
import type { DayLog } from '@/features/wellbeing/wellbeingStore';

/** The Monday of the week to review: this week from Friday on, otherwise last week. */
export function reviewWeek(day: string): string {
  const dow = dayOfWeek(day);
  return dow === 0 || dow >= 5 ? weekStart(day) : addDays(weekStart(day), -7);
}

export const weekDays = (monday: string) => Array.from({ length: 7 }, (_, i) => addDays(monday, i));

export interface WeekInput {
  tasks: Task[];
  habits: Habit[];
  log: HabitLog;
  diary: Record<string, DiaryEntry>;
  days: Record<string, DayLog>;
  transactions: Transaction[];
  focusMins: (day: string) => number;
}

export function weekStats(monday: string, input: WeekInput) {
  const days = weekDays(monday);
  const inWeek = (ymd: string) => ymd >= days[0] && ymd <= days[6];
  const tasksDone = input.tasks.filter(
    (t) => t.done && t.doneAt && inWeek(toYmd(new Date(t.doneAt))),
  ).length;

  let planned = 0;
  let done = 0;
  for (const d of days)
    for (const h of input.habits)
      if (!h.archived && isPlanned(h, d)) {
        planned++;
        if (isDone(input.log, h, d)) done++;
      }

  const sleep = days.map((d) => input.days[d]?.sleep ?? null);
  const water = days.map((d) => input.days[d]?.water ?? 0);
  const slept = sleep.filter((s): s is number => s !== null);
  const spent = input.transactions
    .filter((t) => t.type === 'exp' && inWeek(t.date))
    .reduce((a, t) => a + t.amount, 0);

  return {
    days,
    tasksDone,
    habitRate: planned ? done / planned : null,
    moods: days.map((d) => input.diary[d]?.mood ?? null),
    sleep,
    avgSleep: slept.length ? slept.reduce((a, b) => a + b, 0) / slept.length : null,
    avgWater: water.reduce((a, b) => a + b, 0) / 7,
    spent,
    focus: days.reduce((a, d) => a + input.focusMins(d), 0),
  };
}
