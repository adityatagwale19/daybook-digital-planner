import { FileActions } from '@/components/FileActions';
import { exportReminders } from '@/features/io/pageFiles';
import { useState, type FormEvent } from 'react';
import { BellRing, Trash2 } from 'lucide-react';
import { Card } from '@/components/Card';
import { PageHeader } from '@/components/PageHeader';
import { today } from '@/lib/date';
import {
  DAY_NAMES,
  nextTime,
  PRESETS,
  useReminders,
  type Reminder,
  type RepeatKind,
} from './reminders';
import './Reminders.css';

const KINDS: { id: RepeatKind; label: string }[] = [
  { id: 'daily', label: 'Every day' },
  { id: 'weekdays', label: 'Weekdays' },
  { id: 'days', label: 'Some days' },
  { id: 'once', label: 'Once' },
  { id: 'interval', label: 'Every few hours' },
];

const when = (r: Reminder) => {
  switch (r.kind) {
    case 'daily':
      return `Every day at ${r.time}`;
    case 'weekdays':
      return `Weekdays at ${r.time}`;
    case 'days':
      return `${r.days.map((d) => DAY_NAMES[d]).join(', ') || 'No days'} at ${r.time}`;
    case 'once':
      return `${r.date} at ${r.time}`;
    case 'interval':
      return `Every ${r.everyHours} h, ${r.time} to ${r.until}`;
  }
};

const canNotify = typeof window !== 'undefined' && 'Notification' in window;

/** Reminders you set yourself, shown as notifications and inside the app. */
export function RemindersPage() {
  const items = useReminders((s) => s.items);
  const { save, remove } = useReminders.getState();
  const [perm, setPerm] = useState(canNotify ? Notification.permission : 'denied');
  const [now] = useState(() => new Date());

  const [text, setText] = useState('');
  const [kind, setKind] = useState<RepeatKind>('daily');
  const [time, setTime] = useState('08:00');
  const [days, setDays] = useState<number[]>([1, 3, 5]);
  const [date, setDate] = useState(today());
  const [everyHours, setEveryHours] = useState(2);
  const [until, setUntil] = useState('21:00');

  const add = (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    save({
      text: text.trim(),
      kind,
      time,
      days,
      date,
      everyHours,
      until,
      on: true,
      lastFired: '',
      created: Date.now(),
    });
    setText('');
  };

  return (
    <>
      <PageHeader title="Reminders" subtitle="A nudge at the right time" />
      <div className="page-files">
        <FileActions
          exports={[
            {
              label: 'Add to phone calendar (.ics), rings even when Daycraft is closed',
              run: exportReminders,
            },
          ]}
        />
      </div>

      {perm !== 'granted' && (
        <Card>
          <div className="notify-ask">
            <BellRing size={22} aria-hidden />
            <p>
              {perm === 'denied' && canNotify
                ? 'Notifications are blocked for this site. Allow them in your browser settings to get reminders outside the app.'
                : 'Allow notifications so reminders reach you even when Daycraft is in the background.'}
            </p>
            {canNotify && perm === 'default' && (
              <button
                type="button"
                className="btn"
                onClick={() => void Notification.requestPermission().then(setPerm)}
              >
                Allow
              </button>
            )}
          </div>
        </Card>
      )}

      <Card title="New reminder">
        <form className="rem-form" onSubmit={add}>
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Call Mummy, take vitamins…"
            aria-label="Reminder"
            maxLength={80}
          />
          <div className="segmented rem-kinds" role="group" aria-label="Repeat">
            {KINDS.map((k) => (
              <button
                key={k.id}
                type="button"
                aria-pressed={kind === k.id}
                onClick={() => setKind(k.id)}
              >
                {k.label}
              </button>
            ))}
          </div>
          <div className="rem-row">
            {kind === 'once' && (
              <label className="field">
                Date
                <input
                  type="date"
                  value={date}
                  min={today()}
                  onChange={(e) => setDate(e.target.value)}
                />
              </label>
            )}
            <label className="field">
              {kind === 'interval' ? 'From' : 'At'}
              <input type="time" value={time} onChange={(e) => setTime(e.target.value)} />
            </label>
            {kind === 'interval' && (
              <>
                <label className="field">
                  Until
                  <input type="time" value={until} onChange={(e) => setUntil(e.target.value)} />
                </label>
                <label className="field">
                  Every (hours)
                  <select
                    value={everyHours}
                    onChange={(e) => setEveryHours(Number(e.target.value))}
                  >
                    {[0.5, 1, 1.5, 2, 3, 4].map((h) => (
                      <option key={h} value={h}>
                        {h}
                      </option>
                    ))}
                  </select>
                </label>
              </>
            )}
          </div>
          {kind === 'days' && (
            <div className="rem-days" role="group" aria-label="Days">
              {DAY_NAMES.map((d, i) => (
                <button
                  key={d}
                  type="button"
                  className="chip"
                  aria-pressed={days.includes(i)}
                  onClick={() =>
                    setDays(days.includes(i) ? days.filter((x) => x !== i) : [...days, i].sort())
                  }
                >
                  {d}
                </button>
              ))}
            </div>
          )}
          <button type="submit" className="btn" disabled={!text.trim()}>
            Add reminder
          </button>
        </form>
        <p className="settings-note">Quick start:</p>
        <div className="tag-filter rem-presets">
          {PRESETS.filter((p) => !items.some((r) => r.text === p.text)).map((p) => (
            <button
              key={p.text}
              type="button"
              className="chip"
              onClick={() => save({ ...p, date: today(), lastFired: '', created: Date.now() })}
            >
              + {p.text}
            </button>
          ))}
        </div>
      </Card>

      {items.length > 0 && (
        <Card title="Your reminders">
          <ul className="rem-list">
            {items.map((r) => {
              const next = nextTime(r, now);
              return (
                <li key={r.id} className={r.on ? '' : 'is-off'}>
                  <label className="switch" title={r.on ? 'On' : 'Off'}>
                    <input
                      type="checkbox"
                      checked={r.on}
                      onChange={() => save({ ...r, on: !r.on })}
                      aria-label={`${r.text} on`}
                    />
                    <span />
                  </label>
                  <div>
                    <b>{r.text}</b>
                    <small>
                      {when(r)}
                      {next
                        ? ` · next ${next.toLocaleString([], { weekday: 'short', hour: '2-digit', minute: '2-digit' })}`
                        : ''}
                    </small>
                  </div>
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label={`Delete ${r.text}`}
                    onClick={() => remove(r.id)}
                  >
                    <Trash2 size={16} />
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="settings-note">
            Reminders arrive while Daycraft is open in a tab or installed on your phone. Closing it
            fully stops them until you open it again.
          </p>
        </Card>
      )}
    </>
  );
}
