import { useState, type FormEvent } from 'react';
import { Sheet } from '@/components/Sheet';
import { useEventsStore } from './eventsStore';
import { EVENT_COLORS, type CalendarEvent, type EventRepeat } from './types';

interface Props {
  open: boolean;
  /** Event being edited, or null for a new one. */
  event: CalendarEvent | null;
  /** The day that was tapped, used for new events and "delete this day". */
  day: string;
  /** Start time for a new event, from tapping an empty hour in the day view. */
  startTime?: string | null;
  onClose: () => void;
}

const DURATIONS = [15, 30, 45, 60, 90, 120, 180];
type RepeatChoice = '' | EventRepeat['freq'];

export function EventEditor({ open, event, day, startTime, onClose }: Props) {
  return (
    <Sheet open={open} title={event ? 'Edit event' : 'New event'} onClose={onClose}>
      <EventForm
        key={`${event?.id ?? 'new'}-${day}-${startTime}`}
        event={event}
        day={day}
        startTime={startTime}
        onDone={onClose}
      />
    </Sheet>
  );
}

function EventForm({
  event,
  day,
  startTime,
  onDone,
}: {
  event: CalendarEvent | null;
  day: string;
  startTime?: string | null;
  onDone: () => void;
}) {
  const { addEvent, updateEvent, removeEvent, skipDay } = useEventsStore.getState();

  const [title, setTitle] = useState(event?.title ?? '');
  const [date, setDate] = useState(event?.date ?? day);
  const [allDay, setAllDay] = useState(event ? event.time === null : !startTime);
  const [time, setTime] = useState(event?.time ?? startTime ?? '09:00');
  const [duration, setDuration] = useState(event?.durationMins ?? 60);
  const [place, setPlace] = useState(event?.place ?? '');
  const [notes, setNotes] = useState(event?.notes ?? '');
  const [color, setColor] = useState(event?.color ?? EVENT_COLORS[0]);
  const [repeat, setRepeat] = useState<RepeatChoice>(event?.repeat?.freq ?? '');
  const [until, setUntil] = useState(event?.repeat?.until ?? '');

  const save = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const fields = {
      title: title.trim(),
      date,
      time: allDay ? null : time,
      durationMins: duration,
      place,
      notes,
      color,
      repeat: repeat
        ? {
            freq: repeat,
            days: event?.repeat?.days ?? [],
            until: until || null,
            skip: event?.repeat?.skip ?? [],
          }
        : null,
    };
    if (event) updateEvent(event.id, fields);
    else addEvent(fields);
    onDone();
  };

  return (
    <form onSubmit={save}>
      <label className="field">
        Title
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Meeting, class, birthday…"
          autoFocus
          required
        />
      </label>

      <div className="field-row">
        <label className="field">
          Date
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
        </label>
        <label className="field check-field">
          <input type="checkbox" checked={allDay} onChange={(e) => setAllDay(e.target.checked)} />
          All day
        </label>
      </div>

      {!allDay && (
        <div className="field-row">
          <label className="field">
            Starts
            <input type="time" value={time} onChange={(e) => setTime(e.target.value)} required />
          </label>
          <label className="field">
            Length
            <select value={duration} onChange={(e) => setDuration(Number(e.target.value))}>
              {DURATIONS.map((m) => (
                <option key={m} value={m}>
                  {m < 60 ? `${m} min` : `${m / 60} hr`}
                </option>
              ))}
            </select>
          </label>
        </div>
      )}

      <div className="field-row">
        <label className="field">
          Repeat
          <select value={repeat} onChange={(e) => setRepeat(e.target.value as RepeatChoice)}>
            <option value="">Never</option>
            <option value="daily">Every day</option>
            <option value="weekly">Every week</option>
            <option value="monthly">Every month</option>
          </select>
        </label>
        {repeat && (
          <label className="field">
            Until
            <input
              type="date"
              value={until}
              min={date}
              onChange={(e) => setUntil(e.target.value)}
            />
          </label>
        )}
      </div>

      <label className="field">
        Place
        <input value={place} onChange={(e) => setPlace(e.target.value)} placeholder="Optional" />
      </label>

      <div className="field">
        Colour
        <div className="swatches" role="radiogroup" aria-label="Colour">
          {EVENT_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              role="radio"
              aria-checked={color === c}
              aria-label={`Colour ${c}`}
              className="swatch"
              style={{ '--sw': c } as React.CSSProperties}
              onClick={() => setColor(c)}
            />
          ))}
        </div>
      </div>

      <label className="field">
        Notes
        <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
      </label>

      <div className="row" style={{ justifyContent: 'space-between' }}>
        <button type="submit" className="btn">
          {event ? 'Save' : 'Add event'}
        </button>
        {event && (
          <div className="row">
            {event.repeat && (
              <button
                type="button"
                className="btn danger"
                onClick={() => {
                  skipDay(event.id, day);
                  onDone();
                }}
              >
                Delete this day
              </button>
            )}
            <button
              type="button"
              className="btn danger"
              onClick={() => {
                removeEvent(event.id);
                onDone();
              }}
            >
              {event.repeat ? 'Delete all' : 'Delete'}
            </button>
          </div>
        )}
      </div>
    </form>
  );
}
