import { useState, type DragEvent } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { formatTime, relativeDay } from '@/lib/date';
import { sortTasks } from '@/features/tasks/selectors';
import { useTasksStore } from '@/features/tasks/tasksStore';
import type { Task } from '@/features/tasks/types';
import './BoardView.css';

type Column = 'todo' | 'doing' | 'done';

const COLUMNS: { id: Column; title: string }[] = [
  { id: 'todo', title: 'To do' },
  { id: 'doing', title: 'Doing' },
  { id: 'done', title: 'Done' },
];

const columnOf = (t: Task): Column => (t.done ? 'done' : t.status);

interface Props {
  tasks: Task[];
  onOpen: (task: Task) => void;
}

/** A three-column board. Drag cards on a laptop, or use the arrows on a phone. */
export function BoardView({ tasks, onOpen }: Props) {
  const updateTask = useTasksStore((s) => s.updateTask);
  const toggleTask = useTasksStore((s) => s.toggleTask);
  const [over, setOver] = useState<Column | null>(null);
  // Only recent finished work on the board, so the Done column stays short.
  const [weekAgo] = useState(() => Date.now() - 7 * 86_400_000);

  const moveTo = (task: Task, column: Column) => {
    if (columnOf(task) === column) return;
    if (column === 'done') return toggleTask(task.id);
    if (task.done) toggleTask(task.id);
    updateTask(task.id, { status: column });
  };

  const step = (task: Task, by: -1 | 1) => {
    const i = COLUMNS.findIndex((c) => c.id === columnOf(task));
    const next = COLUMNS[i + by];
    if (next) moveTo(task, next.id);
  };

  const onDrop = (e: DragEvent, column: Column) => {
    e.preventDefault();
    setOver(null);
    const task = tasks.find((t) => t.id === e.dataTransfer.getData('text/plain'));
    if (task) moveTo(task, column);
  };

  return (
    <div className="board">
      {COLUMNS.map((col, ci) => {
        const list = tasks
          .filter((t) => columnOf(t) === col.id && (col.id !== 'done' || t.doneAt > weekAgo))
          .sort(col.id === 'done' ? (a, b) => b.doneAt - a.doneAt : sortTasks);

        return (
          <section
            key={col.id}
            className={`board-col ${over === col.id ? 'is-over' : ''}`}
            aria-label={col.title}
            onDragOver={(e) => {
              e.preventDefault();
              setOver(col.id);
            }}
            onDragLeave={() => setOver(null)}
            onDrop={(e) => onDrop(e, col.id)}
          >
            <h2 className="board-col-title">
              {col.title} <span>{list.length}</span>
            </h2>

            {list.map((t) => (
              <article
                key={t.id}
                className={`board-card pri-${t.priority}`}
                draggable
                onDragStart={(e) => e.dataTransfer.setData('text/plain', t.id)}
              >
                <button type="button" className="board-card-title" onClick={() => onOpen(t)}>
                  {t.title}
                </button>
                <div className="board-card-foot">
                  <span>
                    {t.due && relativeDay(t.due)}
                    {t.time && ` · ${formatTime(t.time)}`}
                    {t.tag && ` · #${t.tag}`}
                  </span>
                  <span className="board-moves">
                    {ci > 0 && (
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label={`Move "${t.title}" to ${COLUMNS[ci - 1].title}`}
                        onClick={() => step(t, -1)}
                      >
                        <ChevronLeft size={16} aria-hidden />
                      </button>
                    )}
                    {ci < COLUMNS.length - 1 && (
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label={`Move "${t.title}" to ${COLUMNS[ci + 1].title}`}
                        onClick={() => step(t, 1)}
                      >
                        <ChevronRight size={16} aria-hidden />
                      </button>
                    )}
                  </span>
                </div>
              </article>
            ))}

            {list.length === 0 && <p className="board-empty">Drop tasks here</p>}
          </section>
        );
      })}
    </div>
  );
}
