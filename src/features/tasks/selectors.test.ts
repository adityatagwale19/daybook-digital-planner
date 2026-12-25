import { describe, expect, it } from 'vitest';
import { makeTask } from './tasksStore';
import { groupTasks, tasksForDay } from './selectors';

const day = '2026-12-25';

describe('groupTasks', () => {
  it('puts tasks into the right sections in order', () => {
    const tasks = [
      makeTask({ title: 'Someday', due: null }),
      makeTask({ title: 'Late', due: '2026-12-20' }),
      makeTask({ title: 'Now', due: day }),
      makeTask({ title: 'Next', due: '2026-12-26' }),
      makeTask({ title: 'Later', due: '2027-01-05' }),
      makeTask({ title: 'Finished', due: day, done: true, doneAt: 1 }),
    ];
    const sections = groupTasks(tasks, day);
    expect(sections.map((s) => s.id)).toEqual([
      'overdue',
      'today',
      'tomorrow',
      'upcoming',
      'someday',
      'done',
    ]);
  });

  it('sorts by time, then priority', () => {
    const tasks = [
      makeTask({ title: 'Low', due: day, priority: 3 }),
      makeTask({ title: 'High', due: day, priority: 1 }),
      makeTask({ title: 'Morning', due: day, time: '08:00' }),
    ];
    expect(groupTasks(tasks, day)[0].tasks.map((t) => t.title)).toEqual(['Morning', 'High', 'Low']);
  });
});

describe('tasksForDay', () => {
  it('counts Top 3, due and overdue tasks', () => {
    const tasks = [
      makeTask({ title: 'Top', due: day, top: day }),
      makeTask({ title: 'Due', due: day, done: true }),
      makeTask({ title: 'Late', due: '2026-12-24' }),
      makeTask({ title: 'Tomorrow', due: '2026-12-26' }),
    ];
    const result = tasksForDay(tasks, day);
    expect(result.top.map((t) => t.title)).toEqual(['Top']);
    expect(result.due.map((t) => t.title).sort()).toEqual(['Due', 'Late']);
    expect(result.doneToday).toBe(1);
    expect(result.total).toBe(3);
  });
});
