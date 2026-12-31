import { describe, expect, it } from 'vitest';
import { useHabitsStore } from '@/features/habits/habitsStore';
import { useMoneyStore } from '@/features/money/moneyStore';
import { useTasksStore } from '@/features/tasks/tasksStore';
import { addSampleData } from './sampleData';

describe('sample data', () => {
  it('fills the main pages', () => {
    addSampleData('2027-01-15');
    expect(useTasksStore.getState().tasks.length).toBeGreaterThanOrEqual(6);
    expect(useHabitsStore.getState().habits).toHaveLength(5);
    expect(Object.keys(useHabitsStore.getState().log).length).toBeGreaterThan(10);
    expect(useMoneyStore.getState().transactions.some((t) => t.note === 'Salary')).toBe(true);
  });
});
