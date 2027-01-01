import type { Habit, HabitLog } from '@/features/habits/types';
import { isDone, isPlanned } from '@/features/habits/streaks';
import type { Task } from '@/features/tasks/types';
import type { DayLog } from '@/features/wellbeing/wellbeingStore';

/*
 * The day score, 0 to 100: how well a day went, from four simple things.
 * Top 3 counts most, then habits, then water and sleep. Parts with nothing planned
 * are left out, so a day with no habits can still score 100.
 */

export interface ScoreInput {
  tasks: Task[];
  habits: Habit[];
  log: HabitLog;
  wellbeing?: DayLog;
  waterGoal: number;
}

const WEIGHTS = { top: 40, habits: 30, water: 15, sleep: 15 };

export function dayScore({ tasks, habits, log, wellbeing, waterGoal }: ScoreInput, day: string) {
  const top = tasks.filter((t) => t.top === day);
  const planned = habits.filter((h) => !h.archived && isPlanned(h, day));
  const parts: { weight: number; value: number }[] = [];

  if (top.length)
    parts.push({ weight: WEIGHTS.top, value: top.filter((t) => t.done).length / top.length });
  if (planned.length)
    parts.push({
      weight: WEIGHTS.habits,
      value: planned.filter((h) => isDone(log, h, day)).length / planned.length,
    });
  if (wellbeing?.water)
    parts.push({ weight: WEIGHTS.water, value: Math.min(1, wellbeing.water / waterGoal) });
  if (wellbeing?.sleep)
    parts.push({ weight: WEIGHTS.sleep, value: Math.min(1, wellbeing.sleep / 7.5) });

  const total = parts.reduce((n, p) => n + p.weight, 0);
  if (!total) return null;
  return Math.round((parts.reduce((n, p) => n + p.weight * p.value, 0) / total) * 100);
}

export function scoreWord(score: number | null) {
  if (score === null) return 'Not started';
  if (score >= 90) return 'Brilliant day';
  if (score >= 70) return 'Strong day';
  if (score >= 40) return 'Getting there';
  return 'Just starting';
}
