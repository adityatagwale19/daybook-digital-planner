import { useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router';
import { ListPlus, Plus } from 'lucide-react';
import { Card } from '@/components/Card';
import { PageHeader } from '@/components/PageHeader';
import { Sheet } from '@/components/Sheet';
import { useTasksStore } from '@/features/tasks/tasksStore';
import { formatTime, parseYmd, relativeDay, today } from '@/lib/date';
import { useStoreReady } from '@/lib/storage/createCollection';
import {
  ATTENDANCE,
  emptyWorkDay,
  hoursBetween,
  monthSummary,
  useMeetings,
  useWorkLog,
  type Meeting,
} from './workStore';
import { Empty } from '@/components/Empty';
import './WorkPage.css';

export function WorkPage() {
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') === 'meetings' ? 'meetings' : 'day';

  return (
    <>
      <PageHeader title="Work" />
      <div className="tag-filter" role="tablist" aria-label="Work sections">
        {(['day', 'meetings'] as const).map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={tab === t}
            aria-pressed={tab === t}
            className="chip"
            onClick={() => setParams(t === 'day' ? {} : { tab: t }, { replace: true })}
          >
            {t === 'day' ? 'Work day' : 'Meetings'}
          </button>
        ))}
      </div>
      {tab === 'day' ? <WorkDayTab /> : <MeetingsTab />}
    </>
  );
}

function WorkDayTab() {
  const { days, officeTarget, updateDay, setOfficeTarget } = useWorkLog();
  const day = today();
  const w = days[day] ?? emptyWorkDay();
  const month = day.slice(0, 7);
  const { counts, hours } = monthSummary(days, month);
  const recent = Object.entries(days)
    .filter(([d, x]) => d !== day && (x.log.trim() || x.where))
    .sort((a, b) => b[0].localeCompare(a[0]))
    .slice(0, 10);

  return (
    <>
      <Card title="Today">
        <div className="attendance" role="radiogroup" aria-label="Where are you working today?">
          {ATTENDANCE.map((a) => (
            <button
              key={a.id}
              type="button"
              role="radio"
              aria-checked={w.where === a.id}
              className="mood"
              onClick={() => updateDay(day, { where: w.where === a.id ? null : a.id })}
            >
              <span aria-hidden>{a.emoji}</span>
              {a.label}
            </button>
          ))}
        </div>
        <div className="field-row">
          <label className="field">
            Started
            <input
              type="time"
              value={w.in}
              onChange={(e) => updateDay(day, { in: e.target.value })}
            />
          </label>
          <label className="field">
            Finished
            <input
              type="time"
              value={w.out}
              onChange={(e) => updateDay(day, { out: e.target.value })}
            />
          </label>
        </div>
        {w.in && w.out && (
          <p className="settings-note">{hoursBetween(w.in, w.out).toFixed(1)} hours today</p>
        )}
        <label className="field">
          What I got done
          <textarea
            rows={4}
            value={w.log}
            onChange={(e) => updateDay(day, { log: e.target.value })}
            placeholder={'Fixed the login bug\nReviewed 2 pull requests\nCall with the design team'}
          />
        </label>
        <p className="settings-note">Handy for standups, weekly reports and appraisal time.</p>
      </Card>

      <Card
        title={parseYmd(`${month}-01`).toLocaleDateString('en-IN', {
          month: 'long',
          year: 'numeric',
        })}
      >
        <div className="work-stats">
          {ATTENDANCE.map((a) => (
            <div key={a.id}>
              <b>{counts[a.id]}</b>
              <small>
                {a.emoji} {a.label}
              </small>
            </div>
          ))}
        </div>
        <p className="settings-note">{hours.toFixed(0)} hours logged this month.</p>
        <label className="field limit-row">
          Office days needed a month
          <input
            inputMode="numeric"
            value={officeTarget || ''}
            placeholder="None"
            onChange={(e) => setOfficeTarget(Number(e.target.value.replace(/\D/g, '')) || 0)}
            aria-label="Office days needed a month"
          />
        </label>
        {officeTarget > 0 && (
          <>
            <div className="goal-bar">
              <span style={{ width: `${Math.min(100, (counts.office / officeTarget) * 100)}%` }} />
            </div>
            <p className="settings-note">
              {counts.office >= officeTarget
                ? 'Office target met this month.'
                : `${officeTarget - counts.office} more office days to go this month.`}
            </p>
          </>
        )}
      </Card>

      {recent.length > 0 && (
        <Card title="Recent days">
          {recent.map(([d, x]) => (
            <div key={d} className="past-entry">
              <small>
                {relativeDay(d)} · {ATTENDANCE.find((a) => a.id === x.where)?.label ?? 'Not set'}
                {x.in && x.out && ` · ${hoursBetween(x.in, x.out).toFixed(1)} h`}
              </small>
              <p>{x.log || '—'}</p>
            </div>
          ))}
        </Card>
      )}
    </>
  );
}

function MeetingsTab() {
  const ready = useStoreReady(useMeetings);
  const meetings = useMeetings((s) => s.items);
  const [editing, setEditing] = useState<Meeting | 'new' | null>(null);
  if (!ready) return null;

  const day = today();
  const upcoming = meetings
    .filter((m) => m.date >= day)
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  const past = meetings.filter((m) => m.date < day).sort((a, b) => b.date.localeCompare(a.date));

  const row = (m: Meeting) => (
    <button key={m.id} type="button" className="past-entry" onClick={() => setEditing(m)}>
      <small>
        {relativeDay(m.date)}
        {m.time && ` · ${formatTime(m.time)}`}
        {m.people && ` · ${m.people}`}
      </small>
      <p>
        <b>{m.title}</b>
        {m.actions.trim() && ` · ${m.actions.trim().split('\n').length} follow-ups`}
      </p>
    </button>
  );

  return (
    <>
      <button
        type="button"
        className="btn"
        style={{ marginBottom: 16 }}
        onClick={() => setEditing('new')}
      >
        <Plus size={18} aria-hidden /> New meeting
      </button>
      <Card title="Coming up">
        {upcoming.length ? (
          upcoming.map(row)
        ) : (
          <Empty sticker="briefcase">No meetings planned.</Empty>
        )}
      </Card>
      {past.length > 0 && <Card title="Past meetings">{past.slice(0, 20).map(row)}</Card>}
      <Sheet
        open={editing !== null}
        title={editing === 'new' ? 'New meeting' : 'Meeting notes'}
        onClose={() => setEditing(null)}
      >
        <MeetingForm
          key={editing === 'new' ? 'new' : editing?.id}
          meeting={editing === 'new' ? null : editing}
          onDone={() => setEditing(null)}
        />
      </Sheet>
    </>
  );
}

function MeetingForm({ meeting, onDone }: { meeting: Meeting | null; onDone: () => void }) {
  const { save, remove } = useMeetings.getState();
  const addTask = useTasksStore((s) => s.addTask);
  const [m, setM] = useState<Omit<Meeting, 'id'>>(
    meeting ?? { title: '', date: today(), time: '', people: '', notes: '', actions: '' },
  );
  const [notice, setNotice] = useState('');
  const set = (change: Partial<Meeting>) => setM((cur) => ({ ...cur, ...change }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!m.title.trim()) return;
    save({ ...m, id: meeting?.id, title: m.title.trim() });
    onDone();
  };

  const toTasks = () => {
    const lines = m.actions
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    lines.forEach((title) => addTask({ title, due: today(), tag: 'work' }));
    setNotice(`${lines.length} follow-up${lines.length === 1 ? '' : 's'} added to today’s tasks.`);
  };

  return (
    <form onSubmit={submit}>
      <label className="field">
        Meeting
        <input
          value={m.title}
          onChange={(e) => set({ title: e.target.value })}
          placeholder="Sprint planning, 1:1 with manager…"
          autoFocus
          required
        />
      </label>
      <div className="field-row">
        <label className="field">
          Date
          <input
            type="date"
            value={m.date}
            onChange={(e) => set({ date: e.target.value })}
            required
          />
        </label>
        <label className="field">
          Time
          <input type="time" value={m.time} onChange={(e) => set({ time: e.target.value })} />
        </label>
      </div>
      <label className="field">
        People
        <input
          value={m.people}
          onChange={(e) => set({ people: e.target.value })}
          placeholder="Rahul, Priya"
        />
      </label>
      <label className="field">
        Notes
        <textarea
          rows={4}
          value={m.notes}
          onChange={(e) => set({ notes: e.target.value })}
          placeholder="Agenda, decisions, key points"
        />
      </label>
      <label className="field">
        Follow-ups, one per line
        <textarea
          rows={3}
          value={m.actions}
          onChange={(e) => set({ actions: e.target.value })}
          placeholder={'Send the deck to Priya\nBook the demo'}
        />
      </label>
      {m.actions.trim() && (
        <button type="button" className="link-btn goal-to-task" onClick={toTasks}>
          <ListPlus size={14} aria-hidden /> Turn follow-ups into tasks
        </button>
      )}
      {notice && <p className="settings-note">{notice}</p>}
      <div className="row" style={{ justifyContent: 'space-between', marginTop: 12 }}>
        <button type="submit" className="btn">
          Save
        </button>
        {meeting && (
          <button
            type="button"
            className="btn danger"
            onClick={() => {
              remove(meeting.id);
              onDone();
            }}
          >
            Delete
          </button>
        )}
      </div>
    </form>
  );
}
