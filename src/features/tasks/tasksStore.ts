import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { idbStorage } from '@/lib/storage/idbStorage';
import { today } from '@/lib/date';
import { nextOccurrence } from './repeat';
import { TOP_LIMIT, type Task } from './types';

export type NewTask = Pick<Task, 'title'> & Partial<Omit<Task, 'id' | 'created'>>;

export function makeTask(input: NewTask): Task {
  return {
    notes: '',
    done: false,
    doneAt: 0,
    due: null,
    time: null,
    tag: '',
    priority: 0,
    estimateMins: null,
    repeat: null,
    top: null,
    status: 'todo',
    nextId: null,
    ...input,
    title: input.title.trim(),
    id: crypto.randomUUID(),
    created: Date.now(),
  };
}

interface TasksState {
  tasks: Task[];
  addTask: (input: NewTask) => Task;
  updateTask: (id: string, change: Partial<Task>) => void;
  /** Ticks a task on or off. Ticking a repeating task creates its next copy. */
  toggleTask: (id: string) => void;
  removeTask: (id: string) => void;
  /** Adds or removes a task from today's Top 3. Returns false if Top 3 is full. */
  toggleTop: (id: string) => boolean;
  addMany: (tasks: Task[]) => void;
}

export const useTasksStore = create<TasksState>()(
  persist(
    (set, get) => ({
      tasks: [],

      addTask: (input) => {
        const task = makeTask(input);
        set((s) => ({ tasks: [...s.tasks, task] }));
        return task;
      },

      updateTask: (id, change) =>
        set((s) => ({ tasks: s.tasks.map((t) => (t.id === id ? { ...t, ...change } : t)) })),

      toggleTask: (id) =>
        set((s) => {
          const task = s.tasks.find((t) => t.id === id);
          if (!task) return s;
          const done = !task.done;
          let tasks = s.tasks.map((t) =>
            t.id === id ? { ...t, done, doneAt: done ? Date.now() : 0 } : t,
          );

          if (done && task.repeat && !task.nextId) {
            const next = makeTask({
              ...task,
              done: false,
              doneAt: 0,
              top: null,
              status: 'todo',
              nextId: null,
              due: nextOccurrence(task.repeat, task.due ?? today()),
            });
            tasks = [...tasks.map((t) => (t.id === id ? { ...t, nextId: next.id } : t)), next];
          }

          // Unticking removes the copy we made, as long as it hasn't been done yet.
          if (!done && task.nextId) {
            const next = tasks.find((t) => t.id === task.nextId);
            if (next && !next.done) tasks = tasks.filter((t) => t.id !== next.id);
            tasks = tasks.map((t) => (t.id === id ? { ...t, nextId: null } : t));
          }

          return { tasks };
        }),

      removeTask: (id) => set((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) })),

      toggleTop: (id) => {
        const day = today();
        const task = get().tasks.find((t) => t.id === id);
        if (!task) return false;
        if (task.top === day) {
          get().updateTask(id, { top: null });
          return true;
        }
        const count = get().tasks.filter((t) => t.top === day).length;
        if (count >= TOP_LIMIT) return false;
        get().updateTask(id, { top: day, due: task.due ?? day });
        return true;
      },

      addMany: (tasks) => set((s) => ({ tasks: [...s.tasks, ...tasks] })),
    }),
    {
      name: 'daybook.tasks',
      version: 1,
      storage: createJSONStorage(() => idbStorage),
      partialize: ({ tasks }) => ({ tasks }),
    },
  ),
);
