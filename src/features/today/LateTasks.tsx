import { CalendarClock } from 'lucide-react';
import { Card } from '@/components/Card';
import { useTasksStore } from '@/features/tasks/tasksStore';

/** Overdue tasks gathered in one place, with one tap to bring them all to today. */
export function LateTasks({ day }: { day: string }) {
  const tasks = useTasksStore((s) => s.tasks);
  const updateTask = useTasksStore((s) => s.updateTask);
  const late = tasks.filter((t) => !t.done && t.due && t.due < day);
  if (late.length === 0) return null;

  return (
    <Card title={`Late · ${late.length}`}>
      <ul className="late-list">
        {late.slice(0, 5).map((t) => (
          <li key={t.id}>
            {t.title} <small>{t.due}</small>
          </li>
        ))}
        {late.length > 5 && <li>and {late.length - 5} more</li>}
      </ul>
      <button
        type="button"
        className="btn ghost"
        onClick={() => late.forEach((t) => updateTask(t.id, { due: day }))}
      >
        <CalendarClock size={16} aria-hidden /> Move all to today
      </button>
    </Card>
  );
}
