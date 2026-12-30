import { beforeEach, describe, expect, it } from 'vitest';
import { useHabitsStore } from './habitsStore';
import { migrateLegacyHabits } from './migrateLegacy';
import { bestStreak, completionRate, currentStreak, daysLabel, missedLastTime } from './streaks';
import type { Habit } from './types';

// Saturday 26 Dec 2026
const day = '2026-12-26';
const daily: Habit = {
  id: 'h',
  name: 'Read',
  icon: '📖',
  days: [0, 1, 2, 3, 4, 5, 6],
  created: '2026-12-01',
  archived: false,
};
const weekdays: Habit = { ...daily, id: 'w', days: [1, 2, 3, 4, 5] };

describe('streaks', () => {
  it('counts back from yesterday while today is still open', () => {
    const log = { '2026-12-23': ['h'], '2026-12-24': ['h'], '2026-12-25': ['h'] };
    expect(currentStreak(daily, log, day)).toBe(3);
    expect(currentStreak(daily, { ...log, [day]: ['h'] }, day)).toBe(4);
  });

  it('skips days the habit is not planned for', () => {
    // Weekdays habit done Mon 21 to Fri 25; Saturday is not planned.
    const log = Object.fromEntries(
      ['21', '22', '23', '24', '25'].map((d) => [`2026-12-${d}`, ['w']]),
    );
    expect(currentStreak(weekdays, log, day)).toBe(5);
  });

  it('remembers the best run', () => {
    const log = {
      '2026-12-01': ['h'],
      '2026-12-02': ['h'],
      '2026-12-03': ['h'],
      '2026-12-25': ['h'],
    };
    expect(bestStreak(daily, log, day)).toBe(3);
    expect(currentStreak(daily, log, day)).toBe(1);
  });

  it('nudges after one missed day', () => {
    expect(missedLastTime(daily, { '2026-12-24': ['h'] }, day)).toBe(true);
    expect(missedLastTime(daily, { '2026-12-25': ['h'] }, day)).toBe(false);
  });

  it('works out the completion rate without counting an unfinished today', () => {
    const log = { '2026-12-25': ['h'], '2026-12-24': ['h'] };
    expect(completionRate(daily, log, 4, day)).toBeCloseTo(2 / 3);
  });

  it('describes planned days', () => {
    expect(daysLabel([1, 2, 3, 4, 5])).toBe('Weekdays');
    expect(daysLabel([1, 3, 5])).toBe('Mon, Wed, Fri');
  });
});

describe('habits store', () => {
  beforeEach(() => useHabitsStore.setState({ habits: [], log: {} }));

  it('ticks a habit on and off', () => {
    const h = useHabitsStore.getState().addHabit({ name: 'Walk' });
    expect(useHabitsStore.getState().toggleHabit(h.id, day)).toBe(true);
    expect(useHabitsStore.getState().log[day]).toEqual([h.id]);
    useHabitsStore.getState().toggleHabit(h.id, day);
    expect(useHabitsStore.getState().log[day]).toBeUndefined();
  });
});

describe('migrating old habits', () => {
  it('maps icons and keeps the log', () => {
    const { habits, log } = migrateLegacyHabits(
      [
        { id: 'a', name: 'Water', icon: 'drop', days: [1, 2], created: '2026-11-01' },
        { bad: true },
      ],
      { '2026-12-01': ['a'], nonsense: 5 },
    );
    expect(habits).toEqual([
      { id: 'a', name: 'Water', icon: '💧', days: [1, 2], created: '2026-11-01', archived: false },
    ]);
    expect(log).toEqual({ '2026-12-01': ['a'] });
  });
});

describe('rest passes', () => {
  const h = {
    id: 'h',
    name: 'Read',
    icon: '📚',
    days: [0, 1, 2, 3, 4, 5, 6],
    created: '2027-01-01',
    archived: false,
  };
  it('forgives one missed day a week', async () => {
    const { currentStreak, restPassUsed } = await import('./streaks');
    // Mon 4 to Fri 8 Jan 2027, Wednesday missed
    const log = {
      '2027-01-04': ['h'],
      '2027-01-05': ['h'],
      '2027-01-07': ['h'],
      '2027-01-08': ['h'],
    };
    expect(currentStreak(h, log, '2027-01-08')).toBe(2);
    expect(currentStreak(h, log, '2027-01-08', true)).toBe(4);
    expect(restPassUsed(h, log, '2027-01-08')).toBe(true);
    // two misses in the same week break it
    const log2 = { '2027-01-04': ['h'], '2027-01-06': ['h'], '2027-01-08': ['h'] };
    expect(currentStreak(h, log2, '2027-01-08', true)).toBe(2);
  });
});
