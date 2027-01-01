import { today } from '@/lib/date';
import { useBooks } from '@/features/books/booksStore';
import { useGoalsStore } from '@/features/goals/goalsStore';
import { useHabitsStore } from '@/features/habits/habitsStore';
import { isDone, isPlanned } from '@/features/habits/streaks';
import { useIdeas } from '@/features/ideas/ideasStore';
import { useListsStore } from '@/features/lists/listsStore';
import { useMoneyStore } from '@/features/money/moneyStore';
import { useNotesStore } from '@/features/notes/notesStore';
import { useRules } from '@/features/rules/rulesStore';
import { routineDone, useSelfCare } from '@/features/selfcare/selfcareStore';
import { useTasksStore } from '@/features/tasks/tasksStore';
import { useVisionStore } from '@/features/vision/visionStore';

const rupees = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`;

/** A short live number for each page on the Everything page ("6 open", "2 of 5"…). */
export function usePageStats(): Record<string, string> {
  const day = today();
  const month = day.slice(0, 7);
  const tasks = useTasksStore((s) => s.tasks);
  const habits = useHabitsStore((s) => s.habits);
  const log = useHabitsStore((s) => s.log);
  const notes = useNotesStore((s) => s.notes);
  const txs = useMoneyStore((s) => s.transactions);
  const goals = useGoalsStore((s) => s.goals);
  const books = useBooks((s) => s.items);
  const lists = useListsStore((s) => s.items);
  const tiles = useVisionStore((s) => s.tiles);
  const ideas = useIdeas((s) => s.items);
  const rules = useRules((s) => s.rules);
  const ruleChecks = useRules((s) => s.checks[day]);
  const routines = useSelfCare((s) => s.routines);
  const ticks = useSelfCare((s) => s.ticks[day]);

  const planned = habits.filter((h) => isPlanned(h, day));
  const open = tasks.filter((t) => !t.done).length;
  const spent = txs
    .filter((t) => t.type === 'exp' && t.date.startsWith(month))
    .reduce((n, t) => n + t.amount, 0);
  const steps = routines.reduce((n, r) => n + r.steps.length, 0);
  const stepsDone = routines.reduce((n, r) => n + routineDone(r, ticks), 0);
  const kept = rules.filter((r) => ruleChecks?.[r.id]).length;

  const stats: Record<string, string> = {
    todo: open ? `${open} open` : 'All clear',
    habits: planned.length
      ? `${planned.filter((h) => isDone(log, h, day)).length} of ${planned.length}`
      : '',
    notes: notes.length ? `${notes.length}` : '',
    money: spent ? `${rupees(spent)} spent` : '',
    goals: goals.length ? `${goals.filter((g) => g.status === 'active').length} active` : '',
    books: books.length ? `${books.filter((b) => b.status === 'reading').length} reading` : '',
    lists: lists.length ? `${lists.length}` : '',
    vision: tiles.length ? `${tiles.length} dreams` : '',
    ideas: ideas.length ? `${ideas.length}` : '',
    rules: rules.length ? `${kept} of ${rules.length} kept` : '',
    selfcare: steps ? `${stepsDone} of ${steps}` : '',
  };
  return stats;
}
