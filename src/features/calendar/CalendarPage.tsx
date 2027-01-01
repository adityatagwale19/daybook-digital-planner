import { FileActions } from '@/components/FileActions';
import { exportCalendar, importCalendar } from '@/features/io/pageFiles';
import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { Card } from '@/components/Card';
import { PageHeader } from '@/components/PageHeader';
import { TaskEditor } from '@/features/todo/TaskEditor';
import type { Task } from '@/features/tasks/types';
import { addDays, formatTime, parseYmd, toYmd, today } from '@/lib/date';
import { DayView } from './DayView';
import { EventEditor } from './EventEditor';
import { MonthView } from './MonthView';
import { WeekView } from './WeekView';
import type { CalendarEvent } from './types';
import { SpecialCard } from './special/SpecialCard';
import { KINDS, nameIn } from './special/special';
import { useSpecial } from './special/useSpecial';
import { useDayItems } from './useDayItems';
import { Empty } from '@/components/Empty';
import './CalendarPage.css';

const VIEWS = [
  { id: 'day', label: 'Day' },
  { id: 'week', label: 'Week' },
  { id: 'month', label: 'Month' },
] as const;
type View = (typeof VIEWS)[number]['id'];

const isYmd = (v: string | null): v is string => !!v && /^\d{4}-\d{2}-\d{2}$/.test(v);

function shift(day: string, view: View, by: number): string {
  if (view === 'day') return addDays(day, by);
  if (view === 'week') return addDays(day, by * 7);
  const d = parseYmd(day);
  return toYmd(new Date(d.getFullYear(), d.getMonth() + by, 1));
}

function heading(day: string, view: View): string {
  const d = parseYmd(day);
  if (view === 'month') return d.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
  if (view === 'week')
    return `Week of ${d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}`;
  return d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });
}

export function CalendarPage() {
  const [params, setParams] = useSearchParams();
  const view: View = VIEWS.some((v) => v.id === params.get('view'))
    ? (params.get('view') as View)
    : 'day';
  const day = isYmd(params.get('d')) ? params.get('d')! : today();
  const newFromLink = params.get('new') === 'event';

  const update = (change: { view?: View; d?: string }) => {
    const next = new URLSearchParams();
    const v = change.view ?? view;
    const d = change.d ?? day;
    if (v !== 'day') next.set('view', v);
    if (d !== today()) next.set('d', d);
    setParams(next, { replace: true });
  };

  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null);
  const [newAt, setNewAt] = useState<string | null | undefined>(undefined);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const eventOpen = editingEvent !== null || newAt !== undefined || newFromLink;

  return (
    <>
      <PageHeader
        title="Calendar"
        subtitle={heading(day, view)}
        actions={
          <button type="button" className="btn" onClick={() => setNewAt(null)}>
            <Plus size={18} aria-hidden /> Event
          </button>
        }
      />
      <div className="page-files">
        <FileActions
          exports={[{ label: 'Calendar file for phone or Google (.ics)', run: exportCalendar }]}
          imports={[
            { label: 'Calendar file (.ics)', accept: '.ics,text/calendar', read: importCalendar },
          ]}
        />
      </div>

      <div className="cal-toolbar">
        <div className="segmented" role="group" aria-label="View">
          {VIEWS.map((v) => (
            <button
              key={v.id}
              type="button"
              aria-pressed={view === v.id}
              onClick={() => update({ view: v.id })}
            >
              {v.label}
            </button>
          ))}
        </div>
        <div className="row">
          <button
            type="button"
            className="icon-btn"
            aria-label="Previous"
            onClick={() => update({ d: shift(day, view, -1) })}
          >
            <ChevronLeft size={20} aria-hidden />
          </button>
          <button type="button" className="btn ghost" onClick={() => update({ d: today() })}>
            Today
          </button>
          <button
            type="button"
            className="icon-btn"
            aria-label="Next"
            onClick={() => update({ d: shift(day, view, 1) })}
          >
            <ChevronRight size={20} aria-hidden />
          </button>
        </div>
      </div>

      {view === 'day' && (
        <DayView
          day={day}
          onOpenEvent={setEditingEvent}
          onOpenTask={setEditingTask}
          onNewAt={(t) => setNewAt(t)}
        />
      )}
      {view === 'week' && <WeekView day={day} onPickDay={(d) => update({ view: 'day', d })} />}
      {view === 'month' && (
        <>
          <MonthView day={day} onPickDay={(d) => update({ d })} />
          <DayAgenda day={day} onOpenEvent={setEditingEvent} onOpenTask={setEditingTask} />
          <SpecialCard />
        </>
      )}

      <EventEditor
        open={eventOpen}
        event={editingEvent}
        day={day}
        startTime={newAt}
        onClose={() => {
          setEditingEvent(null);
          setNewAt(undefined);
          if (newFromLink) update({});
        }}
      />
      <TaskEditor
        open={editingTask !== null}
        task={editingTask}
        onClose={() => setEditingTask(null)}
      />
    </>
  );
}

/** The selected day's list under the month grid. */
function DayAgenda({
  day,
  onOpenEvent,
  onOpenTask,
}: {
  day: string;
  onOpenEvent: (ev: CalendarEvent) => void;
  onOpenTask: (t: Task) => void;
}) {
  const { events, tasks } = useDayItems(day);
  const { list: special, lang } = useSpecial(day);
  const title = parseYmd(day).toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
  });

  return (
    <Card title={title}>
      {special.map((s) => (
        <p
          key={s.id}
          className="agenda-special"
          style={{ '--sp': KINDS[s.kind].color } as React.CSSProperties}
        >
          <i className="special-dot" /> {nameIn(s, lang)}
          {s.note && <small>{s.note}</small>}
        </p>
      ))}
      {events.length + tasks.length === 0 && special.length === 0 && (
        <Empty sticker="calendar">Nothing planned.</Empty>
      )}
      <ul className="agenda">
        {events.map((e) => (
          <li key={e.id}>
            <button
              type="button"
              onClick={() => onOpenEvent(e)}
              style={{ '--ev': e.color } as React.CSSProperties}
            >
              <span className="agenda-time">{e.time ? formatTime(e.time) : 'All day'}</span>
              <span className="agenda-title">{e.title}</span>
            </button>
          </li>
        ))}
        {tasks.map((t) => (
          <li key={t.id}>
            <button type="button" onClick={() => onOpenTask(t)} className={t.done ? 'is-done' : ''}>
              <span className="agenda-time">{t.time ? formatTime(t.time) : 'Task'}</span>
              <span className="agenda-title">{t.title}</span>
            </button>
          </li>
        ))}
      </ul>
    </Card>
  );
}
