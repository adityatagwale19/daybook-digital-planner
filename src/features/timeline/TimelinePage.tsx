import { useState } from 'react';
import { X } from 'lucide-react';
import { Card } from '@/components/Card';
import { PageHeader } from '@/components/PageHeader';
import { eventsOn } from '@/features/calendar/occurrences';
import { useEventsStore } from '@/features/calendar/eventsStore';
import { useFocusStore } from '@/features/focus/focusStore';
import { tasksForDay } from '@/features/tasks/selectors';
import { useTasksStore } from '@/features/tasks/tasksStore';
import { formatTime, today } from '@/lib/date';
import './TimelinePage.css';

/*
 * Your day as a 24-hour orbit: the outer ring is what you planned (events and blocked tasks),
 * the inner ring is what actually happened (focus sessions and finished tasks).
 * Below it, give unscheduled tasks a time: that's time-blocking.
 */

interface Block {
  start: number; // minutes from midnight
  mins: number;
  title: string;
  kind: 'event' | 'task' | 'focus';
}

const toMin = (hm: string) => Number(hm.slice(0, 2)) * 60 + Number(hm.slice(3, 5));
const toHm = (m: number) =>
  `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

/** A point on the clock face for a minute of the day (midnight at the top). */
function point(min: number, r: number) {
  const a = (min / 1440) * Math.PI * 2 - Math.PI / 2;
  return [100 + r * Math.cos(a), 100 + r * Math.sin(a)];
}

function arc(start: number, mins: number, r: number) {
  const end = start + Math.max(mins, 8);
  const [x1, y1] = point(start, r);
  const [x2, y2] = point(end, r);
  return `M ${x1} ${y1} A ${r} ${r} 0 ${end - start > 720 ? 1 : 0} 1 ${x2} ${y2}`;
}

export function TimelinePage() {
  const day = today();
  const tasks = useTasksStore((s) => s.tasks);
  const updateTask = useTasksStore((s) => s.updateTask);
  const events = useEventsStore((s) => s.events);
  const sessions = useFocusStore((s) => s.sessions);
  const [now] = useState(() => new Date());
  const nowMin = now.getHours() * 60 + now.getMinutes();

  const { top, due } = tasksForDay(tasks, day);
  const todays = [...top, ...due];
  const planned: Block[] = [
    ...eventsOn(events, day)
      .filter((e) => e.time)
      .map((e) => ({
        start: toMin(e.time!),
        mins: e.durationMins,
        title: e.title,
        kind: 'event' as const,
      })),
    ...todays
      .filter((t) => t.time)
      .map((t) => ({
        start: toMin(t.time!),
        mins: t.estimateMins ?? 30,
        title: t.title,
        kind: 'task' as const,
      })),
  ].sort((a, b) => a.start - b.start);
  const actual: Block[] = sessions
    .filter((s) => s.day === day)
    .map((s) => {
      const d = new Date(s.startedAt);
      return {
        start: d.getHours() * 60 + d.getMinutes(),
        mins: s.minutes,
        title: s.taskTitle || 'Focus',
        kind: 'focus' as const,
      };
    });
  const doneDots = todays
    .filter((t) => t.done && t.doneAt)
    .map((t) => {
      const d = new Date(t.doneAt);
      return d.getHours() * 60 + d.getMinutes();
    });
  const plannedMins = planned.reduce((n, b) => n + b.mins, 0);
  const focusMins = actual.reduce((n, b) => n + b.mins, 0);
  const unscheduled = todays.filter((t) => !t.done && !t.time);
  const nextFree = Math.ceil((nowMin + 15) / 30) * 30;

  return (
    <>
      <PageHeader title="Timeline" subtitle="Where your hours go" sticker="timer" />
      <Card>
        <div className="orbit-wrap">
          <svg
            className="orbit"
            viewBox="0 0 200 200"
            role="img"
            aria-label="Your day as a 24-hour clock"
          >
            <circle cx="100" cy="100" r="86" className="orbit-track" />
            <circle cx="100" cy="100" r="68" className="orbit-track" />
            {/* Night from 10 pm to 6 am, shaded */}
            <path d={arc(22 * 60, 8 * 60, 95)} className="orbit-night" />
            {Array.from({ length: 24 }, (_, h) => {
              const [x1, y1] = point(h * 60, 95);
              const [x2, y2] = point(h * 60, h % 6 ? 92 : 89);
              return <line key={h} x1={x1} y1={y1} x2={x2} y2={y2} className="orbit-tick" />;
            })}
            {[0, 6, 12, 18].map((h) => {
              const [x, y] = point(h * 60, 102);
              return (
                <text
                  key={h}
                  x={x}
                  y={y}
                  className="orbit-hour"
                  textAnchor="middle"
                  dominantBaseline="middle"
                >
                  {h === 0 ? '12a' : h === 12 ? '12p' : h > 12 ? `${h - 12}p` : `${h}a`}
                </text>
              );
            })}
            {planned.map((b, i) => (
              <path key={`p${i}`} d={arc(b.start, b.mins, 86)} className={`orbit-block ${b.kind}`}>
                <title>{`${formatTime(toHm(b.start))} ${b.title}`}</title>
              </path>
            ))}
            {actual.map((b, i) => (
              <path key={`a${i}`} d={arc(b.start, b.mins, 68)} className="orbit-block focus">
                <title>{`${formatTime(toHm(b.start))} focused ${b.mins} min`}</title>
              </path>
            ))}
            {doneDots.map((m, i) => {
              const [x, y] = point(m, 68);
              return <circle key={`d${i}`} cx={x} cy={y} r="3.2" className="orbit-done" />;
            })}
            {(() => {
              const [x, y] = point(nowMin, 80);
              return <line x1="100" y1="100" x2={x} y2={y} className="orbit-hand" />;
            })()}
            <circle cx="100" cy="100" r="3" className="orbit-pin" />
            <text x="100" y="124" textAnchor="middle" className="orbit-now">
              {formatTime(toHm(nowMin))}
            </text>
          </svg>
          <ul className="orbit-legend">
            <li>
              <i className="event" /> Events
            </li>
            <li>
              <i className="task" /> Blocked tasks · {Math.round(plannedMins / 6) / 10} h planned
            </li>
            <li>
              <i className="focus" /> Focus · {focusMins} min
            </li>
            <li>
              <i className="done" /> Task finished
            </li>
          </ul>
        </div>
      </Card>

      <Card title="Block your day">
        <p className="settings-note">
          Give each task a time and a length. It shows on the orbit and in your calendar.
        </p>
        {unscheduled.length === 0 && (
          <p className="settings-note">Every task for today has a time.</p>
        )}
        <ul className="block-list">
          {unscheduled.map((t, i) => (
            <li key={t.id}>
              <span className="block-title">{t.title}</span>
              <button
                type="button"
                className="btn ghost"
                onClick={() =>
                  updateTask(t.id, {
                    time: toHm(nextFree + i * 30),
                    estimateMins: t.estimateMins ?? 30,
                  })
                }
              >
                {formatTime(toHm(nextFree + i * 30))}
              </button>
              <input
                type="time"
                aria-label={`Time for ${t.title}`}
                onChange={(e) =>
                  e.target.value &&
                  updateTask(t.id, { time: e.target.value, estimateMins: t.estimateMins ?? 30 })
                }
              />
            </li>
          ))}
        </ul>
        {planned.length > 0 && (
          <>
            <h3 className="block-head">Planned</h3>
            <ul className="block-list">
              {todays
                .filter((t) => t.time)
                .sort((a, b) => a.time!.localeCompare(b.time!))
                .map((t) => (
                  <li key={t.id} className={t.done ? 'is-done' : ''}>
                    <span className="block-time">{formatTime(t.time!)}</span>
                    <span className="block-title">{t.title}</span>
                    <select
                      value={t.estimateMins ?? 30}
                      aria-label={`Length of ${t.title}`}
                      onChange={(e) => updateTask(t.id, { estimateMins: Number(e.target.value) })}
                    >
                      {[15, 30, 45, 60, 90, 120].map((m) => (
                        <option key={m} value={m}>
                          {m < 60 ? `${m} min` : `${m / 60} h`}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      className="icon-btn"
                      aria-label={`Unblock ${t.title}`}
                      onClick={() => updateTask(t.id, { time: null })}
                    >
                      <X size={16} />
                    </button>
                  </li>
                ))}
            </ul>
          </>
        )}
      </Card>
    </>
  );
}
