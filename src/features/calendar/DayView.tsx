import { useEffect, useRef, useState } from 'react';
import { useEventsStore } from './eventsStore';
import { useTasksStore } from '@/features/tasks/tasksStore';
import type { Task } from '@/features/tasks/types';
import { TaskItem } from '@/features/todo/TaskItem';
import { formatTime, today } from '@/lib/date';
import { fromMinutes } from './occurrences';
import type { CalendarEvent } from './types';
import { useDayItems } from './useDayItems';
import { KINDS, nameIn } from './special/special';
import { useSpecial } from './special/useSpecial';
import './special/Special.css';

const HOUR_PX = 56;
const START_HOUR = 6;
const END_HOUR = 24;

interface Props {
  day: string;
  onOpenEvent: (ev: CalendarEvent) => void;
  onOpenTask: (task: Task) => void;
  onNewAt: (time: string) => void;
}

const hourLabel = (h: number) => `${h % 12 || 12} ${h < 12 || h === 24 ? 'am' : 'pm'}`;

/** A timeline from 6 am to midnight with events and timed tasks. */
export function DayView({ day, onOpenEvent, onOpenTask, onNewAt }: Props) {
  const { allDay, untimedTasks, blocks } = useDayItems(day);
  const { list: special, lang } = useSpecial(day);
  const events = useEventsStore((s) => s.events);
  const tasks = useTasksStore((s) => s.tasks);
  const scroller = useRef<HTMLDivElement>(null);
  const [nowMins, setNowMins] = useState(
    () => new Date().getHours() * 60 + new Date().getMinutes(),
  );
  const isToday = day === today();

  // Keep the red "now" line moving.
  useEffect(() => {
    const id = setInterval(
      () => setNowMins(new Date().getHours() * 60 + new Date().getMinutes()),
      60_000,
    );
    return () => clearInterval(id);
  }, []);

  // Start scrolled near the current hour (or 8 am).
  useEffect(() => {
    const hour = isToday ? Math.max(START_HOUR, Math.floor(nowMins / 60) - 1) : 8;
    if (scroller.current) scroller.current.scrollTop = (hour - START_HOUR) * HOUR_PX;
    // Only when the day changes, not every minute.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [day]);

  const hours = Array.from({ length: END_HOUR - START_HOUR }, (_, i) => START_HOUR + i);
  const top = (mins: number) => ((mins - START_HOUR * 60) / 60) * HOUR_PX;

  return (
    <div className="dayview">
      {(allDay.length > 0 || untimedTasks.length > 0 || special.length > 0) && (
        <div className="dayview-allday">
          {special.map((sp) => (
            <p
              key={sp.id}
              className="agenda-special"
              style={{ '--sp': KINDS[sp.kind].color } as React.CSSProperties}
            >
              <i className="special-dot" /> {nameIn(sp, lang)}
            </p>
          ))}
          {allDay.map((ev) => (
            <button
              key={ev.id}
              type="button"
              className="allday-chip"
              style={{ '--ev': ev.color } as React.CSSProperties}
              onClick={() => onOpenEvent(ev)}
            >
              {ev.title}
            </button>
          ))}
          {untimedTasks.length > 0 && (
            <ul className="task-list">
              {untimedTasks.map((t) => (
                <TaskItem key={t.id} task={t} onOpen={onOpenTask} hideDate />
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="dayview-scroll" ref={scroller}>
        <div className="dayview-grid" style={{ height: hours.length * HOUR_PX }}>
          {hours.map((h) => (
            <button
              key={h}
              type="button"
              className="dayview-hour"
              style={{ top: top(h * 60), height: HOUR_PX }}
              aria-label={`New event at ${hourLabel(h)}`}
              onClick={() => onNewAt(fromMinutes(h * 60))}
            >
              <span>{hourLabel(h)}</span>
            </button>
          ))}

          {blocks
            .filter((b) => b.start + b.duration > START_HOUR * 60)
            .map((b) => (
              <button
                key={b.id}
                type="button"
                className={`block block-${b.kind} ${b.done ? 'is-done' : ''} ${b.duration < 45 ? 'is-short' : ''}`}
                style={
                  {
                    '--ev': b.color,
                    top: top(Math.max(b.start, START_HOUR * 60)),
                    height: Math.max(22, (b.duration / 60) * HOUR_PX - 2),
                    left: `calc(52px + (100% - 56px) * ${b.lane / b.lanes})`,
                    width: `calc((100% - 56px) / ${b.lanes} - 4px)`,
                  } as React.CSSProperties
                }
                onClick={() => {
                  if (b.kind === 'event') {
                    const ev = events.find((e) => e.id === b.id);
                    if (ev) onOpenEvent(ev);
                  } else {
                    const t = tasks.find((x) => x.id === b.id);
                    if (t) onOpenTask(t);
                  }
                }}
              >
                <b>{b.title}</b>
                <span>
                  {formatTime(fromMinutes(b.start))}
                  {b.duration >= 45 && ` – ${formatTime(fromMinutes(b.start + b.duration))}`}
                </span>
              </button>
            ))}

          {isToday && nowMins >= START_HOUR * 60 && (
            <div className="now-line" style={{ top: top(nowMins) }} aria-hidden />
          )}
        </div>
      </div>
    </div>
  );
}
