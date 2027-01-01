import { addDays, parseYmd, toYmd, today, weekStart } from '@/lib/date';
import { useEventsStore } from './eventsStore';
import { useTasksStore } from '@/features/tasks/tasksStore';
import { occursOn } from './occurrences';
import {
  KINDS,
  MR_WEEKDAYS,
  nameIn,
  specialOn,
  toMr,
  useBirthdays,
  useCalPrefs,
} from './special/special';

interface Props {
  day: string;
  onPickDay: (day: string) => void;
}

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/** A month grid. Dots show events (their colour) and open tasks. */
export function MonthView({ day, onPickDay }: Props) {
  const events = useEventsStore((s) => s.events);
  const tasks = useTasksStore((s) => s.tasks);
  const d = parseYmd(day);
  const first = toYmd(new Date(d.getFullYear(), d.getMonth(), 1));
  const start = weekStart(first);
  const cells = Array.from({ length: 42 }, (_, i) => addDays(start, i));
  const now = today();
  const show = useCalPrefs((s) => s.show);
  const lang = useCalPrefs((s) => s.lang);
  const birthdays = useBirthdays((s) => s.items);

  return (
    <div className="monthview" role="grid" aria-label="Month">
      {WEEKDAYS.map((w, i) => (
        <span key={w} className="month-wd" role="columnheader">
          {lang === 'mr' ? MR_WEEKDAYS[i] : w}
        </span>
      ))}
      {cells.map((c) => {
        const date = parseYmd(c);
        const evs = events.filter((e) => occursOn(e, c));
        const openTasks = tasks.filter((t) => t.due === c && !t.done).length;
        const special = specialOn(c, show, birthdays);
        const classes = [
          'month-cell',
          date.getMonth() !== d.getMonth() && 'is-other',
          c === now && 'is-today',
          c === day && 'is-selected',
        ]
          .filter(Boolean)
          .join(' ');
        return (
          <button
            key={c}
            type="button"
            role="gridcell"
            className={classes}
            aria-label={`${date.toLocaleDateString('en-IN', { day: 'numeric', month: 'long' })}: ${special.map((s) => s.en).join(', ')}${special.length ? ', ' : ''}${evs.length} events, ${openTasks} tasks`}
            aria-selected={c === day}
            onClick={() => onPickDay(c)}
          >
            <span className="month-num">
              {lang === 'mr' ? toMr(date.getDate()) : date.getDate()}
              {lang === 'both' && <small>{toMr(date.getDate())}</small>}
            </span>
            {special[0] && (
              <span
                className="month-special"
                style={{ '--sp': KINDS[special[0].kind].color } as React.CSSProperties}
              >
                {nameIn(special[0], lang === 'both' ? 'en' : lang)}
              </span>
            )}
            <span className="month-dots">
              {evs.slice(0, 3).map((e) => (
                <i key={e.id} style={{ background: e.color }} />
              ))}
              {openTasks > 0 && <i className="dot-task" />}
            </span>
          </button>
        );
      })}
    </div>
  );
}
