import { Check, Flag, Repeat, Star } from 'lucide-react';
import { formatTime, relativeDay } from '@/lib/date';
import { isOverdue } from '@/features/tasks/selectors';
import { useTasksStore } from '@/features/tasks/tasksStore';
import { today } from '@/lib/date';
import type { Task } from '@/features/tasks/types';
import './TaskItem.css';
import { celebrateTask } from '@/features/celebrate/cheers';

interface Props {
  task: Task;
  onOpen: (task: Task) => void;
  /** Hide the date when the section already says which day it is. */
  hideDate?: boolean;
  /** Show a star button to add or remove the task from today's Top 3. */
  onToggleTop?: (task: Task) => void;
}

export function TaskItem({ task, onOpen, hideDate, onToggleTop }: Props) {
  const toggleTask = useTasksStore((s) => s.toggleTask);
  const overdue = isOverdue(task);
  const inTop = task.top === today();

  return (
    <li className={`task ${task.done ? 'is-done' : ''}`}>
      <button
        type="button"
        role="checkbox"
        aria-checked={task.done}
        aria-label={`Mark "${task.title}" as ${task.done ? 'not done' : 'done'}`}
        className={`task-check pri-${task.priority}`}
        onClick={(e) => {
          const el = e.currentTarget;
          toggleTask(task.id);
          if (!task.done) celebrateTask(el);
        }}
      >
        {task.done && <Check size={14} strokeWidth={3} aria-hidden />}
      </button>

      <button type="button" className="task-main" onClick={() => onOpen(task)}>
        <span className="task-title">{task.title}</span>
        <span className="task-meta">
          {task.due && !hideDate && (
            <span className={overdue ? 'is-late' : ''}>{relativeDay(task.due)}</span>
          )}
          {task.time && <span>{formatTime(task.time)}</span>}
          {task.repeat && <Repeat size={12} aria-label="Repeats" />}
          {task.tag && <span className="task-tag">#{task.tag}</span>}
          {task.priority === 1 && <Flag size={12} aria-label="High priority" className="is-high" />}
          {task.status === 'doing' && !task.done && <span className="task-doing">Doing</span>}
        </span>
      </button>

      {onToggleTop ? (
        <button
          type="button"
          className={`icon-btn task-star-btn ${inTop ? 'is-on' : ''}`}
          aria-pressed={inTop}
          aria-label={inTop ? `Remove "${task.title}" from Top 3` : `Add "${task.title}" to Top 3`}
          onClick={() => onToggleTop(task)}
        >
          <Star size={18} aria-hidden />
        </button>
      ) : (
        inTop && <Star size={16} className="task-star" aria-label="In today’s Top 3" />
      )}
    </li>
  );
}
