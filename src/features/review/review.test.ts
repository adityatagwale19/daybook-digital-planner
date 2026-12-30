import { describe, expect, it } from 'vitest';
import { reviewWeek, weekStats } from './weekStats';

describe('weekly review', () => {
  it('reviews this week from Friday and last week earlier', () => {
    expect(reviewWeek('2027-01-08')).toBe('2027-01-04'); // Friday
    expect(reviewWeek('2027-01-10')).toBe('2027-01-04'); // Sunday
    expect(reviewWeek('2027-01-12')).toBe('2027-01-04'); // Tuesday: last week
  });

  it('adds up the week', () => {
    const habit = {
      id: 'h',
      name: 'Walk',
      icon: '🚶',
      days: [0, 1, 2, 3, 4, 5, 6],
      created: '2027-01-01',
      archived: false,
    };
    const stats = weekStats('2027-01-04', {
      tasks: [],
      habits: [habit],
      log: { '2027-01-04': ['h'], '2027-01-05': ['h'] },
      diary: {},
      days: {
        '2027-01-04': { water: 7, energy: null, sleep: 8, intention: '' },
        '2027-01-05': { water: 7, energy: null, sleep: 6, intention: '' },
      },
      transactions: [
        {
          id: 't',
          type: 'exp',
          amount: 500,
          category: 'food',
          note: '',
          date: '2027-01-06',
          pay: null,
          created: 0,
        },
      ],
      focusMins: () => 10,
    });
    expect(stats.habitRate).toBeCloseTo(2 / 7);
    expect(stats.avgSleep).toBe(7);
    expect(stats.avgWater).toBe(2);
    expect(stats.spent).toBe(500);
    expect(stats.focus).toBe(70);
  });
});
