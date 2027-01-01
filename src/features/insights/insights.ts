import { addDays } from '@/lib/date';

/*
 * Insights: patterns in your own entries. Compares days with and without something
 * (slept well, worked out, focused…) using mood or energy as the outcome. Needs at least
 * 4 logged days on each side before it says anything.
 */

export interface InsightData {
  today: string;
  /** Mood 1–4 by day (diary). */
  mood: Record<string, number>;
  /** Energy 1–5 and sleep hours by day (Today's check-in). */
  energy: Record<string, number>;
  sleep: Record<string, number>;
  water: Record<string, number>;
  workoutDays: Set<string>;
  focusByDay: Record<string, number>;
  focusSessions: { startedAt: number; minutes: number }[];
  /** For each day: habits planned and done, or absent when nothing was planned. */
  habitsByDay: Record<string, { planned: number; done: number }>;
  diaryDays: Set<string>;
  spendByDay: Record<string, number>;
  tasksDoneByDay: Record<string, number>;
}

export interface Factor {
  label: string;
  /** Average outcome on days with the factor minus days without it. */
  diff: number;
  withAvg: number;
  withoutAvg: number;
  days: number;
}

const avg = (a: number[]) => a.reduce((s, x) => s + x, 0) / a.length;

/** What goes with better (or worse) days, strongest first. */
export function factors(d: InsightData, outcome: 'mood' | 'energy', lookback = 90): Factor[] {
  const out = outcome === 'mood' ? d.mood : d.energy;
  const days = Array.from({ length: lookback }, (_, i) => addDays(d.today, -i)).filter(
    (x) => out[x] != null,
  );
  const spendDays = Object.values(d.spendByDay);
  const usualSpend = spendDays.length ? avg(spendDays) : 0;
  const tests: [string, (day: string) => boolean | null][] = [
    ['Slept 7 hours or more', (x) => (d.sleep[x] != null ? d.sleep[x] >= 7 : null)],
    ['Worked out', (x) => d.workoutDays.has(x)],
    ['Focused for an hour or more', (x) => (d.focusByDay[x] ?? 0) >= 60],
    [
      'Kept every habit',
      (x) => (d.habitsByDay[x] ? d.habitsByDay[x].done >= d.habitsByDay[x].planned : null),
    ],
    ['Wrote in your diary', (x) => d.diaryDays.has(x)],
    ['Drank 8 glasses of water', (x) => (d.water[x] != null ? d.water[x] >= 8 : null)],
    ['Finished 3 or more tasks', (x) => (d.tasksDoneByDay[x] ?? 0) >= 3],
    [
      'Spent more than usual',
      (x) => (usualSpend ? (d.spendByDay[x] ?? 0) > usualSpend * 1.5 : null),
    ],
  ];
  return tests
    .map(([label, test]) => {
      const yes: number[] = [];
      const no: number[] = [];
      for (const x of days) {
        const v = test(x);
        if (v === true) yes.push(out[x]);
        else if (v === false) no.push(out[x]);
      }
      if (yes.length < 4 || no.length < 4) return null;
      const withAvg = avg(yes);
      const withoutAvg = avg(no);
      return {
        label,
        diff: withAvg - withoutAvg,
        withAvg,
        withoutAvg,
        days: yes.length + no.length,
      };
    })
    .filter((f): f is Factor => f !== null && Math.abs(f.diff) >= 0.15)
    .sort((a, b) => Math.abs(b.diff) - Math.abs(a.diff));
}

/** Focus minutes by hour of day, 6 am to 11 pm, and the best two hours. */
export function focusHours(sessions: InsightData['focusSessions']) {
  const by = Array<number>(24).fill(0);
  for (const s of sessions) by[new Date(s.startedAt).getHours()] += s.minutes;
  const hours = by.map((m, h) => ({ h, m })).slice(6, 24);
  const best = [...hours]
    .sort((a, b) => b.m - a.m)
    .filter((x) => x.m > 0)
    .slice(0, 2)
    .map((x) => x.h);
  return { hours, best };
}

/** Average by weekday (Monday first) over the last `weeks` weeks. */
export function byWeekday(values: Record<string, number>, today: string, weeks = 12) {
  const sum = Array<number>(7).fill(0);
  const count = Array<number>(7).fill(0);
  for (let i = 0; i < weeks * 7; i++) {
    const day = addDays(today, -i);
    const wd = (new Date(`${day}T00:00`).getDay() + 6) % 7;
    sum[wd] += values[day] ?? 0;
    count[wd]++;
  }
  return sum.map((s, i) => (count[i] ? s / count[i] : 0));
}

/** This week against last week (the last 7 days against the 7 before). */
export function weekCompare(values: Record<string, number>, today: string) {
  let now = 0;
  let before = 0;
  for (let i = 0; i < 7; i++) {
    now += values[addDays(today, -i)] ?? 0;
    before += values[addDays(today, -7 - i)] ?? 0;
  }
  return { now, before, change: before ? (now - before) / before : null };
}
