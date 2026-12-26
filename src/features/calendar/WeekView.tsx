import { addDays, parseYmd, today } from '@/lib/date';
import { formatTime } from '@/lib/date';
import { useEventsStore } from './eventsStore';
import { useTasksStore } from '@/features/tasks/tasksStore';
import { eventsOn } from './occurrences';
import { weekStart } from '@/lib/date';

interface Props {
  /** Any day in the week to show. */
  day: string;
  onPickDay: (day: string) => void;
}

/** Seven days, Monday first, each with its events and tasks. */
export function WeekView({ day, onPickDay }: Props) {
  const events = useEventsStore((s) => s.events);
  const tasks = useTasksStore((s) => s.tasks);
  const start = weekStart(day);
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i));
  const now = today();

  return (
    <div className="weekview">
      {days.map((d) => {
        const evs = eventsOn(events, d);
        const ts = tasks.filter((t) => t.due === d);
        const date = parseYmd(d);
        return (
          <button
            key={d}
            type="button"
            className={`week-day ${d === now ? 'is-today' : ''}`}
            onClick={() => onPickDay(d)}
          >
            <span className="week-day-head">
              <span>{date.toLocaleDateString('en-IN', { weekday: 'short' })}</span>
              <b>{date.getDate()}</b>
            </span>
            <span className="week-day-items">
              {evs.map((e) => (
                <span
                  key={e.id}
                  className="week-item"
                  style={{ '--ev': e.color } as React.CSSProperties}
                >
                  {e.time && <small>{formatTime(e.time)}</small>} {e.title}
                </span>
              ))}
              {ts.map((t) => (
                <span key={t.id} className={`week-item is-task ${t.done ? 'is-done' : ''}`}>
                  {t.time && <small>{formatTime(t.time)}</small>} {t.title}
                </span>
              ))}
              {evs.length + ts.length === 0 && <span className="week-free">Free</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}
