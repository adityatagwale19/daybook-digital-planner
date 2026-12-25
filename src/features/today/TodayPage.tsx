import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { Clock, Star } from 'lucide-react';
import { Card } from '@/components/Card';
import { PageHeader } from '@/components/PageHeader';
import { ProgressRing } from '@/components/ProgressRing';
import { tasksForDay } from '@/features/tasks/selectors';
import { useTasksStore } from '@/features/tasks/tasksStore';
import { TOP_LIMIT, type Task } from '@/features/tasks/types';
import { TaskEditor } from '@/features/todo/TaskEditor';
import { TaskItem } from '@/features/todo/TaskItem';
import { formatTime, today } from '@/lib/date';
import { useAppStore } from '@/store';
import './TodayPage.css';

function greeting(hour: number): string {
  if (hour < 5) return 'Still up';
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function cheer(done: number, total: number): string {
  if (total === 0) return 'A clear day. Add what matters most.';
  if (done === total) return 'Everything done. Enjoy the rest of your day.';
  if (done === 0) return 'Start with the first small thing.';
  return `${total - done} to go. One thing at a time.`;
}

export function TodayPage() {
  const name = useAppStore((s) => s.profile.name);
  const tasks = useTasksStore((s) => s.tasks);
  const addTask = useTasksStore((s) => s.addTask);
  const toggleTop = useTasksStore((s) => s.toggleTop);

  const [draft, setDraft] = useState('');
  const [editing, setEditing] = useState<Task | null>(null);
  const [notice, setNotice] = useState('');

  const now = new Date();
  const day = today();
  const { top, due, doneToday, total } = tasksForDay(tasks, day);
  const nowHm = now.toTimeString().slice(0, 5);
  const upNext = [...top, ...due]
    .filter((t) => !t.done && t.time && t.time >= nowHm)
    .sort((a, b) => a.time!.localeCompare(b.time!))[0];

  const onToggleTop = (task: Task) => {
    const ok = toggleTop(task.id);
    setNotice(ok ? '' : `Top 3 is full. Remove one first.`);
  };

  const quickAdd = (e: FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    addTask({ title: draft, due: day });
    setDraft('');
  };

  return (
    <>
      <PageHeader
        title={`${greeting(now.getHours())}${name ? `, ${name}` : ''}`}
        subtitle={now.toLocaleDateString('en-IN', {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
        })}
      />

      <section className="today-hero">
        <ProgressRing value={total ? doneToday / total : 0} label="Tasks done today">
          <span className="today-count">
            <b>{doneToday}</b>/{total}
          </span>
        </ProgressRing>
        <div>
          <p className="today-cheer">{cheer(doneToday, total)}</p>
          {upNext && (
            <p className="today-next">
              <Clock size={14} aria-hidden /> Up next: {upNext.title} at {formatTime(upNext.time!)}
            </p>
          )}
        </div>
      </section>

      <Card title={`Top ${TOP_LIMIT}`}>
        {top.length === 0 ? (
          <p className="today-empty">
            <Star size={16} aria-hidden /> Tap the star on a task to make it one of today’s three
            most important.
          </p>
        ) : (
          <ul className="task-list">
            {top.map((t) => (
              <TaskItem
                key={t.id}
                task={t}
                onOpen={setEditing}
                onToggleTop={onToggleTop}
                hideDate
              />
            ))}
          </ul>
        )}
        {notice && (
          <p className="today-notice" role="status">
            {notice}
          </p>
        )}
      </Card>

      <Card title="Today’s tasks">
        <form className="quick-add" onSubmit={quickAdd}>
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Add a task for today…"
            aria-label="Add a task for today"
          />
          <button type="submit" className="btn" disabled={!draft.trim()}>
            Add
          </button>
        </form>
        {due.length === 0 ? (
          <p className="today-empty">Nothing else due today.</p>
        ) : (
          <ul className="task-list">
            {due.map((t) => (
              <TaskItem
                key={t.id}
                task={t}
                onOpen={setEditing}
                onToggleTop={onToggleTop}
                hideDate={t.due === day}
              />
            ))}
          </ul>
        )}
        <Link to="/todo" className="link-btn">
          All tasks
        </Link>
      </Card>

      <TaskEditor open={editing !== null} task={editing} onClose={() => setEditing(null)} />
    </>
  );
}
