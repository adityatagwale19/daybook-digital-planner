import { describe, expect, it } from 'vitest';
import { makeTask } from '@/features/tasks/tasksStore';
import { dayScore, scoreWord } from './dayScore';

const day = '2027-01-04';
const habit = {
  id: 'h1',
  name: 'Read',
  icon: '📖',
  days: [0, 1, 2, 3, 4, 5, 6],
  created: '2027-01-01',
  archived: false,
};

describe('day score', () => {
  it('is empty when nothing is planned', () => {
    expect(dayScore({ tasks: [], habits: [], log: {}, waterGoal: 8 }, day)).toBeNull();
    expect(scoreWord(null)).toBe('Not started');
  });

  it('weighs Top 3 and habits, leaving out what is not planned', () => {
    const tasks = [
      { ...makeTask({ title: 'A' }), top: day, done: true },
      { ...makeTask({ title: 'B' }), top: day, done: false },
    ];
    // Top 3 half done (40 × 0.5) and the habit done (30 × 1) out of 70
    expect(dayScore({ tasks, habits: [habit], log: { [day]: ['h1'] }, waterGoal: 8 }, day)).toBe(
      71,
    );
  });

  it('counts water and sleep up to their goals', () => {
    const wellbeing = { water: 8, sleep: 9, energy: null, intention: '' };
    expect(dayScore({ tasks: [], habits: [], log: {}, wellbeing, waterGoal: 8 }, day)).toBe(100);
  });
});
