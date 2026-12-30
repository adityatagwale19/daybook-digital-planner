export type Phase = 'dawn' | 'day' | 'dusk' | 'night';

export function phaseOf(hour: number): Phase {
  if (hour >= 5 && hour < 8) return 'dawn';
  if (hour >= 8 && hour < 17) return 'day';
  if (hour >= 17 && hour < 20) return 'dusk';
  return 'night';
}

/** Day of the year (1 = 1 January) and the number of days in that year. */
export function yearProgress(date: Date): { day: number; total: number } {
  const start = new Date(date.getFullYear(), 0, 1);
  const total = new Date(date.getFullYear(), 1, 29).getMonth() === 1 ? 366 : 365;
  const day =
    Math.floor(
      (new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime() - start.getTime()) /
        86_400_000,
    ) + 1;
  return { day, total };
}

/** Share of today's tasks and habits that are done, 0 to 1. */
export const dayScore = (done: number, total: number) => (total ? done / total : 0);
