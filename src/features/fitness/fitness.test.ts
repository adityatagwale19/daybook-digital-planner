import { describe, expect, it } from 'vitest';
import { activeStreak, weekMinutes, type Workout } from './fitnessStore';

const w = (date: string, minutes = 30): Workout => ({
  id: date + minutes,
  date,
  type: 'Walk',
  minutes,
  note: '',
});

describe('fitness', () => {
  it('adds up this week from Monday', () => {
    // 30 Dec 2026 is a Wednesday; the week starts Monday 28 Dec.
    expect(
      weekMinutes([w('2026-12-27'), w('2026-12-28', 45), w('2026-12-30', 20)], '2026-12-30'),
    ).toBe(65);
  });

  it('counts an active streak', () => {
    expect(activeStreak([w('2026-12-28'), w('2026-12-29')], '2026-12-30')).toBe(2);
    expect(activeStreak([w('2026-12-27')], '2026-12-30')).toBe(0);
  });
});
