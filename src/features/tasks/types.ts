/** How a task repeats. Matches the original app so old data carries over. */
export type Repeat =
  | { type: 'day' }
  | { type: 'weekdays' }
  | { type: 'week'; dow: number }
  | { type: 'month'; dom: number };

/** 0 = none, 1 = high, 2 = medium, 3 = low */
export type Priority = 0 | 1 | 2 | 3;

export type TaskStatus = 'todo' | 'doing';

export interface Task {
  id: string;
  title: string;
  notes: string;
  done: boolean;
  doneAt: number;
  /** YYYY-MM-DD, or null for "someday". */
  due: string | null;
  /** HH:MM */
  time: string | null;
  tag: string;
  priority: Priority;
  estimateMins: number | null;
  repeat: Repeat | null;
  /** The day this task is in that day's Top 3. */
  top: string | null;
  /** Column on the board. Done tasks use `done` instead. */
  status: TaskStatus;
  created: number;
  /** When a repeating task is done, the id of the next copy we created. */
  nextId: string | null;
}

export const PRIORITY_LABELS: Record<Priority, string> = {
  0: 'None',
  1: 'High',
  2: 'Medium',
  3: 'Low',
};

export const TOP_LIMIT = 3;
