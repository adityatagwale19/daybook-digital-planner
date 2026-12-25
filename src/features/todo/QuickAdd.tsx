import { useState, type FormEvent } from 'react';
import { CalendarDays, Clock, Flag, Hash, Repeat } from 'lucide-react';
import { parseQuickTask } from '@/features/tasks/parseQuickTask';
import { repeatLabel } from '@/features/tasks/repeat';
import { useTasksStore } from '@/features/tasks/tasksStore';
import { PRIORITY_LABELS } from '@/features/tasks/types';
import { formatTime, relativeDay, today } from '@/lib/date';
import './QuickAdd.css';

interface Props {
  /** Tag to use when the text doesn't include one. */
  defaultTag?: string;
}

/**
 * One-line task entry that understands plain words:
 * "Call Mom tomorrow 6pm #family !high". Shows what it understood before adding.
 */
export function QuickAdd({ defaultTag = '' }: Props) {
  const addTask = useTasksStore((s) => s.addTask);
  const [text, setText] = useState('');
  const parsed = text.trim() ? parseQuickTask(text) : null;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!parsed) return;
    addTask({ ...parsed, due: parsed.due ?? today(), tag: parsed.tag || defaultTag });
    setText('');
  };

  return (
    <form className="quick-add-wrap" onSubmit={submit}>
      <div className="quick-add">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Add a task, e.g. Call Mom 6pm"
          aria-label="Add a task"
          aria-describedby="quick-add-preview"
        />
        <button type="submit" className="btn" disabled={!parsed}>
          Add
        </button>
      </div>

      <p id="quick-add-preview" className="quick-add-preview" aria-live="polite">
        {parsed && (
          <>
            <span className="chip">
              <CalendarDays size={13} aria-hidden /> {relativeDay(parsed.due ?? today())}
            </span>
            {parsed.time && (
              <span className="chip">
                <Clock size={13} aria-hidden /> {formatTime(parsed.time)}
              </span>
            )}
            {(parsed.tag || defaultTag) && (
              <span className="chip">
                <Hash size={13} aria-hidden /> {parsed.tag || defaultTag}
              </span>
            )}
            {parsed.priority > 0 && (
              <span className="chip">
                <Flag size={13} aria-hidden /> {PRIORITY_LABELS[parsed.priority]}
              </span>
            )}
            {parsed.repeat && (
              <span className="chip">
                <Repeat size={13} aria-hidden /> {repeatLabel(parsed.repeat)}
              </span>
            )}
          </>
        )}
      </p>
    </form>
  );
}
