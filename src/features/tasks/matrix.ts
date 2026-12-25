import { addDays, today } from '@/lib/date';
import type { Task } from './types';

export type Quadrant = 'do' | 'plan' | 'quick' | 'drop';

/**
 * Eisenhower matrix.
 * Important = high or medium priority. Urgent = due by tomorrow (or overdue).
 */
export function quadrantOf(task: Task, day = today()): Quadrant {
  const important = task.priority === 1 || task.priority === 2;
  const urgent = task.due !== null && task.due <= addDays(day, 1);
  if (important && urgent) return 'do';
  if (important) return 'plan';
  if (urgent) return 'quick';
  return 'drop';
}

export const QUADRANTS: { id: Quadrant; title: string; hint: string }[] = [
  { id: 'do', title: 'Do now', hint: 'Important and due soon' },
  { id: 'plan', title: 'Plan', hint: 'Important, not urgent' },
  { id: 'quick', title: 'Keep it quick', hint: 'Urgent, less important' },
  { id: 'drop', title: 'Later or drop', hint: 'Neither' },
];
