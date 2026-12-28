import { beforeEach, describe, expect, it } from 'vitest';
import {
  migrateLegacyGoals,
  nextStep,
  progressOf,
  stepsFromLines,
  useGoalsStore,
} from './goalsStore';

describe('goals', () => {
  beforeEach(() => useGoalsStore.setState({ goals: [] }));

  it('works out progress from steps and finds the next one', () => {
    useGoalsStore.getState().saveGoal({
      title: 'Buy a flat',
      why: '',
      area: 'Money',
      due: null,
      status: 'active',
      milestones: stepsFromLines(['Save down payment', 'Check loan', 'Shortlist projects'], []),
    });
    const goal = useGoalsStore.getState().goals[0];
    useGoalsStore.getState().toggleMilestone(goal.id, goal.milestones[0].id);

    const updated = useGoalsStore.getState().goals[0];
    expect(progressOf(updated)).toBeCloseTo(1 / 3);
    expect(nextStep(updated)?.title).toBe('Check loan');
  });

  it('keeps done steps when the list is edited', () => {
    const before = [{ id: 'a', title: 'One', done: true }];
    const after = stepsFromLines(['One', '', 'Two'], before);
    expect(after).toHaveLength(2);
    expect(after[0]).toEqual(before[0]);
    expect(after[1]).toMatchObject({ title: 'Two', done: false });
  });

  it('migrates old goals', () => {
    const [g] = migrateLegacyGoals([
      {
        id: 'g1',
        title: 'Run 10K',
        area: 'Fitness',
        status: 'done',
        milestones: [{ id: 'm', title: '5K', done: true, due: null }],
      },
    ]);
    expect(g).toMatchObject({
      area: 'Personal',
      status: 'done',
      milestones: [{ id: 'm', title: '5K', done: true }],
    });
  });
});
