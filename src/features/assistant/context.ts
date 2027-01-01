import { addDays, today } from '@/lib/date';
import { eventsOn } from '@/features/calendar/occurrences';
import { useEventsStore } from '@/features/calendar/eventsStore';
import { useGoalsStore } from '@/features/goals/goalsStore';
import { useHabitsStore } from '@/features/habits/habitsStore';
import { monthOf, monthTotals, spendByCategory } from '@/features/money/selectors';
import { useMoneyStore } from '@/features/money/moneyStore';
import { useTasksStore } from '@/features/tasks/tasksStore';

/** Areas the user can choose to share. Diary and Break free are never part of this list. */
export const SHAREABLE = [
  { id: 'tasks', label: 'Tasks' },
  { id: 'calendar', label: 'Calendar (next 7 days)' },
  { id: 'habits', label: 'Habits' },
  { id: 'goals', label: 'Goals' },
  { id: 'money', label: 'Money totals for this month' },
] as const;

export type Shareable = (typeof SHAREABLE)[number]['id'];

/** A short plain-text summary of the chosen areas. Only titles, dates and totals; no notes. */
export function buildContext(share: Shareable[], day = today()): string {
  const out: string[] = [`Today is ${day}.`];

  if (share.includes('tasks')) {
    const open = useTasksStore.getState().tasks.filter((t) => !t.done);
    const overdue = open.filter((t) => t.due && t.due < day);
    const dueToday = open.filter((t) => t.due === day);
    const line = (t: (typeof open)[number]) =>
      `- ${t.title}${t.time ? ` at ${t.time}` : ''}${t.priority === 1 ? ' (high priority)' : ''}`;
    out.push(
      `Open tasks: ${open.length}. Due today: ${dueToday.length}. Overdue: ${overdue.length}.`,
    );
    if (dueToday.length) out.push('Due today:', ...dueToday.slice(0, 25).map(line));
    if (overdue.length)
      out.push('Overdue:', ...overdue.slice(0, 15).map((t) => `${line(t)} (was due ${t.due})`));
  }

  if (share.includes('calendar')) {
    const events = useEventsStore.getState().events;
    const lines: string[] = [];
    for (let i = 0; i < 7; i++) {
      const d = addDays(day, i);
      for (const e of eventsOn(events, d))
        lines.push(`- ${d}${e.time ? ` ${e.time}` : ''}: ${e.title}`);
    }
    out.push(
      lines.length ? 'Calendar, next 7 days:' : 'No calendar events in the next 7 days.',
      ...lines.slice(0, 40),
    );
  }

  if (share.includes('habits')) {
    const { habits, log } = useHabitsStore.getState();
    const active = habits.filter((h) => !h.archived);
    const done = new Set(log[day] ?? []);
    if (active.length)
      out.push(
        'Habits today:',
        ...active.map((h) => `- ${h.name}: ${done.has(h.id) ? 'done' : 'not yet'}`),
      );
  }

  if (share.includes('goals')) {
    const goals = useGoalsStore.getState().goals.filter((g) => g.status === 'active');
    if (goals.length)
      out.push(
        'Active goals:',
        ...goals.map((g) => {
          const doneSteps = g.milestones.filter((m) => m.done).length;
          return `- ${g.title}${g.due ? ` (by ${g.due})` : ''}: ${doneSteps}/${g.milestones.length} steps done`;
        }),
      );
  }

  if (share.includes('money')) {
    const { transactions, categories, budget } = useMoneyStore.getState();
    const month = monthOf(day);
    const { spent, earned } = monthTotals(transactions, month);
    const top = spendByCategory(transactions, categories, month)
      .filter((c) => c.spent > 0)
      .slice(0, 5)
      .map((c) => `${c.category.name} ₹${Math.round(c.spent)}`);
    out.push(
      `Money this month: spent ₹${Math.round(spent)}, earned ₹${Math.round(earned)}${budget ? `, budget ₹${budget}` : ''}.`,
      top.length ? `Top spending: ${top.join(', ')}.` : '',
    );
  }

  return out.filter(Boolean).join('\n');
}

export const SYSTEM_PROMPT = `You are Ask Daycraft, a friendly planning assistant inside the user's personal planner.
Be brief and practical. Use short lists. Use Indian rupees (₹) and Indian number style for money.
Base answers on the planner summary below. If something is not in it, say so instead of guessing.
You cannot change the planner yourself; suggest what the user can do.
This is not medical, legal or financial advice; say so briefly when it matters.`;
