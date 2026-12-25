import { beforeEach, describe, expect, it } from 'vitest';
import { today } from '@/lib/date';
import { migrateLegacyTasks } from './migrateLegacy';
import { useTasksStore } from './tasksStore';

const store = () => useTasksStore.getState();

describe('tasks store', () => {
  beforeEach(() => useTasksStore.setState({ tasks: [] }));

  it('adds a task with sensible defaults', () => {
    const t = store().addTask({ title: '  Call the bank  ' });
    expect(t.title).toBe('Call the bank');
    expect(t).toMatchObject({ done: false, priority: 0, status: 'todo', due: null });
  });

  it('creates the next copy when a repeating task is done, and removes it when unticked', () => {
    const t = store().addTask({
      title: 'Water plants',
      due: '2026-12-25',
      repeat: { type: 'day' },
    });
    store().toggleTask(t.id);
    expect(store().tasks).toHaveLength(2);
    expect(store().tasks[1]).toMatchObject({
      title: 'Water plants',
      due: '2026-12-26',
      done: false,
    });

    store().toggleTask(t.id);
    expect(store().tasks).toHaveLength(1);
    expect(store().tasks[0].done).toBe(false);
  });

  it('keeps Top 3 to three tasks', () => {
    const ids = ['a', 'b', 'c', 'd'].map((title) => store().addTask({ title }).id);
    expect(ids.slice(0, 3).every((id) => store().toggleTop(id))).toBe(true);
    expect(store().toggleTop(ids[3])).toBe(false);
    expect(store().tasks.filter((t) => t.top === today())).toHaveLength(3);
  });
});

describe('migrating old tasks', () => {
  it('maps the old fields and skips broken entries', () => {
    const tasks = migrateLegacyTasks([
      {
        id: 'x1',
        title: 'Old task',
        pri: 1,
        est: 30,
        repeat: { type: 'week', dow: 2 },
        status: 'doing',
      },
      { id: 'x2' },
      'nonsense',
    ]);
    expect(tasks).toHaveLength(1);
    expect(tasks[0]).toMatchObject({
      id: 'x1',
      priority: 1,
      estimateMins: 30,
      repeat: { type: 'week', dow: 2 },
      status: 'doing',
    });
  });
});
