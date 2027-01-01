import { describe, expect, it } from 'vitest';
import { addDays } from '@/lib/date';
import { byWeekday, factors, focusHours, weekCompare, type InsightData } from './insights';

const today = '2027-01-31';
const empty = (): InsightData => ({
  today,
  mood: {},
  energy: {},
  sleep: {},
  water: {},
  workoutDays: new Set(),
  focusByDay: {},
  focusSessions: [],
  habitsByDay: {},
  diaryDays: new Set(),
  spendByDay: {},
  tasksDoneByDay: {},
});

describe('insights', () => {
  it('finds that workout days are better days, and stays quiet without enough data', () => {
    const d = empty();
    for (let i = 0; i < 10; i++) {
      const day = addDays(today, -i);
      d.mood[day] = i % 2 ? 2 : 4;
      if (i % 2 === 0) d.workoutDays.add(day);
    }
    const [f] = factors(d, 'mood');
    expect(f.label).toBe('Worked out');
    expect(f.diff).toBe(2);
    expect(factors(empty(), 'mood')).toEqual([]);
  });

  it('finds the best focus hours', () => {
    const at = (h: number) => new Date(2027, 0, 5, h).getTime();
    const { best } = focusHours([
      { startedAt: at(9), minutes: 50 },
      { startedAt: at(9), minutes: 25 },
      { startedAt: at(21), minutes: 30 },
    ]);
    expect(best).toEqual([9, 21]);
  });

  it('compares weeks and weekdays', () => {
    expect(weekCompare({ [today]: 100, [addDays(today, -8)]: 50 }, today)).toEqual({
      now: 100,
      before: 50,
      change: 1,
    });
    // 31 Jan 2027 is a Sunday: the last slot, Monday first
    expect(byWeekday({ [today]: 120 }, today, 1)[6]).toBe(120);
  });
});
