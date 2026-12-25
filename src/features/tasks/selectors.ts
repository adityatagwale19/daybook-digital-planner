import { addDays, daysBetween, today } from '@/lib/date';
import type { Task } from './types';

/** Open tasks first by time, then priority (high first, none last), then oldest. */
export function sortTasks(a: Task, b: Task): number {
  const time = (t: Task) => t.time ?? '99:99';
  const pri = (t: Task) => t.priority || 9;
  return time(a).localeCompare(time(b)) || pri(a) - pri(b) || a.created - b.created;
}

export type SectionId = 'overdue' | 'today' | 'tomorrow' | 'upcoming' | 'someday' | 'done';

export interface Section {
  id: SectionId;
  title: string;
  tasks: Task[];
}

const TITLES: Record<SectionId, string> = {
  overdue: 'Overdue',
  today: 'Today',
  tomorrow: 'Tomorrow',
  upcoming: 'Upcoming',
  someday: 'Someday',
  done: 'Done',
};

function sectionOf(task: Task, day: string): SectionId {
  if (task.done) return 'done';
  if (!task.due) return 'someday';
  const diff = daysBetween(day, task.due);
  if (diff < 0) return 'overdue';
  if (diff === 0) return 'today';
  if (diff === 1) return 'tomorrow';
  return 'upcoming';
}

/** Splits tasks into the sections shown on the To-do page. Empty sections are left out. */
export function groupTasks(tasks: Task[], day = today()): Section[] {
  const groups = new Map<SectionId, Task[]>();
  for (const t of tasks) {
    const id = sectionOf(t, day);
    groups.set(id, [...(groups.get(id) ?? []), t]);
  }

  const order: SectionId[] = ['overdue', 'today', 'tomorrow', 'upcoming', 'someday', 'done'];
  return order.flatMap((id) => {
    const list = groups.get(id);
    if (!list) return [];
    const sorted =
      id === 'done'
        ? [...list].sort((a, b) => b.doneAt - a.doneAt)
        : id === 'upcoming'
          ? [...list].sort((a, b) => (a.due ?? '').localeCompare(b.due ?? '') || sortTasks(a, b))
          : [...list].sort(sortTasks);
    return [{ id, title: TITLES[id], tasks: sorted }];
  });
}

/** Tasks for a given day's Today page: due that day (or earlier and still open), plus Top 3. */
export function tasksForDay(tasks: Task[], day = today()) {
  const top = tasks.filter((t) => t.top === day);
  const due = tasks.filter(
    (t) => t.top !== day && t.due !== null && (t.due === day || (t.due < day && !t.done)),
  );
  const doneToday =
    tasks.filter((t) => t.done && t.due === day).length +
    top.filter((t) => t.done && t.due !== day).length;
  const total = top.length + due.filter((t) => t.due === day || !t.done).length;
  const openFirst = (a: Task, b: Task) => Number(a.done) - Number(b.done) || sortTasks(a, b);
  return { top: top.sort(openFirst), due: due.sort(openFirst), doneToday, total };
}

export const allTags = (tasks: Task[]) =>
  [...new Set(tasks.map((t) => t.tag).filter(Boolean))].sort((a, b) => a.localeCompare(b));

export const isOverdue = (t: Task, day = today()) => !t.done && t.due !== null && t.due < day;

export const tomorrow = () => addDays(today(), 1);
