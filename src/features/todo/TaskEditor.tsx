import { offerUndo } from '@/features/undo/undoStore';
import { useState, type FormEvent } from 'react';
import { Sheet } from '@/components/Sheet';
import { useTasksStore } from '@/features/tasks/tasksStore';
import { PRIORITY_LABELS, type Priority, type Repeat, type Task } from '@/features/tasks/types';
import { dayOfWeek, parseYmd, today } from '@/lib/date';

interface Props {
  /** The task to edit, or null to create a new one. */
  task: Task | null;
  open: boolean;
  onClose: () => void;
  defaults?: Partial<Task>;
}

type RepeatChoice = '' | Repeat['type'];

function repeatFrom(choice: RepeatChoice, due: string | null): Repeat | null {
  const day = due ?? today();
  if (choice === 'day' || choice === 'weekdays') return { type: choice };
  if (choice === 'week') return { type: 'week', dow: dayOfWeek(day) };
  if (choice === 'month') return { type: 'month', dom: parseYmd(day).getDate() };
  return null;
}

export function TaskEditor({ task, open, onClose, defaults }: Props) {
  return (
    <Sheet open={open} title={task ? 'Edit task' : 'New task'} onClose={onClose}>
      {/* Remount the form for each task so its fields start fresh. */}
      <TaskForm key={task?.id ?? 'new'} task={task} onDone={onClose} defaults={defaults} />
    </Sheet>
  );
}

function TaskForm({
  task,
  onDone,
  defaults,
}: {
  task: Task | null;
  onDone: () => void;
  defaults?: Partial<Task>;
}) {
  const { addTask, updateTask, removeTask } = useTasksStore.getState();
  const start = { ...defaults, ...task };

  const [title, setTitle] = useState(start.title ?? '');
  const [notes, setNotes] = useState(start.notes ?? '');
  const [due, setDue] = useState(start.due ?? '');
  const [time, setTime] = useState(start.time ?? '');
  const [tag, setTag] = useState(start.tag ?? '');
  const [priority, setPriority] = useState<Priority>(start.priority ?? 0);
  const [repeat, setRepeat] = useState<RepeatChoice>(start.repeat?.type ?? '');

  const save = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const fields = {
      title: title.trim(),
      notes,
      due: due || null,
      time: time || null,
      tag: tag.trim().replace(/^#/, ''),
      priority,
      repeat: repeatFrom(repeat, due || null),
    };
    if (task) updateTask(task.id, fields);
    else addTask(fields);
    onDone();
  };

  const remove = () => {
    if (task) {
      const copy = task;
      removeTask(task.id);
      offerUndo(`Deleted “${copy.title}”`, () =>
        useTasksStore.setState((s) => ({ tasks: [...s.tasks, copy] })),
      );
    }
    onDone();
  };

  return (
    <form onSubmit={save}>
      <label className="field">
        Task
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="What needs doing?"
          autoFocus
          required
        />
      </label>

      <div className="field-row">
        <label className="field">
          Date
          <input type="date" value={due} onChange={(e) => setDue(e.target.value)} />
        </label>
        <label className="field">
          Time
          <input type="time" value={time} onChange={(e) => setTime(e.target.value)} />
        </label>
      </div>

      <div className="field">
        Priority
        <div className="segmented" role="group" aria-label="Priority">
          {([1, 2, 3, 0] as Priority[]).map((p) => (
            <button
              key={p}
              type="button"
              aria-pressed={priority === p}
              onClick={() => setPriority(p)}
            >
              {PRIORITY_LABELS[p]}
            </button>
          ))}
        </div>
      </div>

      <div className="field-row">
        <label className="field">
          Tag
          <input value={tag} onChange={(e) => setTag(e.target.value)} placeholder="work, home…" />
        </label>
        <label className="field">
          Repeat
          <select value={repeat} onChange={(e) => setRepeat(e.target.value as RepeatChoice)}>
            <option value="">Never</option>
            <option value="day">Every day</option>
            <option value="weekdays">Weekdays</option>
            <option value="week">Every week</option>
            <option value="month">Every month</option>
          </select>
        </label>
      </div>

      <label className="field">
        Notes
        <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
      </label>

      <div className="row" style={{ justifyContent: 'space-between' }}>
        <button type="submit" className="btn">
          {task ? 'Save' : 'Add task'}
        </button>
        {task && (
          <button type="button" className="btn danger" onClick={remove}>
            Delete
          </button>
        )}
      </div>
    </form>
  );
}
