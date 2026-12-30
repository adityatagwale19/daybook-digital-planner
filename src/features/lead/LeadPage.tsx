import { useState, type FormEvent } from 'react';
import { Plus } from 'lucide-react';
import { Card } from '@/components/Card';
import { PageHeader } from '@/components/PageHeader';
import { Sheet } from '@/components/Sheet';
import { addDays, daysBetween, relativeDay, today } from '@/lib/date';
import { useStoreReady } from '@/lib/storage/createCollection';
import { useDecisions, usePeople, type Person } from './leadStore';

export function LeadPage() {
  const peopleReady = useStoreReady(usePeople);
  const decisionsReady = useStoreReady(useDecisions);
  const ready = peopleReady && decisionsReady;
  const people = usePeople((s) => s.items);
  const decisions = useDecisions((s) => s.items);
  const patchPerson = usePeople((s) => s.patch);
  const saveDecision = useDecisions((s) => s.save);
  const [editing, setEditing] = useState<Person | 'new' | null>(null);
  const [decision, setDecision] = useState('');
  const [why, setWhy] = useState('');
  if (!ready) return null;

  const day = today();
  const sorted = [...people].sort((a, b) => (a.next || '9').localeCompare(b.next || '9'));

  return (
    <>
      <PageHeader title="Lead" subtitle="Your team, 1:1s and decisions" />

      <Card title="Team and 1:1s">
        {people.length === 0 && (
          <p className="settings-note">
            Add the people you lead or mentor to keep track of 1:1s and notes.
          </p>
        )}
        {sorted.map((p) => {
          const overdue = p.next && daysBetween(day, p.next) < 0;
          return (
            <div key={p.id} className="tx">
              <span className="avatar" aria-hidden>
                {p.name[0]?.toUpperCase()}
              </span>
              <button
                type="button"
                className="tx-main"
                style={{ textAlign: 'left' }}
                onClick={() => setEditing(p)}
              >
                <b>{p.name}</b>
                <small className={overdue ? 'is-bad' : ''}>
                  {p.role && `${p.role} · `}
                  {p.next ? `1:1 ${relativeDay(p.next)}` : 'No 1:1 planned'}
                </small>
              </button>
              {p.next && (
                <button
                  type="button"
                  className="btn ghost"
                  onClick={() => patchPerson(p.id, { next: addDays(day, p.every || 14) })}
                >
                  Done
                </button>
              )}
            </div>
          );
        })}
        <button type="button" className="link-btn" onClick={() => setEditing('new')}>
          <Plus size={14} aria-hidden /> Add a person
        </button>
      </Card>

      <Card title="Decision log">
        <form
          onSubmit={(e: FormEvent) => {
            e.preventDefault();
            if (!decision.trim()) return;
            saveDecision({ date: day, decision: decision.trim(), why: why.trim(), owner: '' });
            setDecision('');
            setWhy('');
          }}
        >
          <label className="field">
            Decision
            <input
              value={decision}
              onChange={(e) => setDecision(e.target.value)}
              placeholder="Move releases to Thursdays"
            />
          </label>
          <label className="field">
            Why
            <input
              value={why}
              onChange={(e) => setWhy(e.target.value)}
              placeholder="Fewer weekend incidents"
            />
          </label>
          <button type="submit" className="btn ghost" disabled={!decision.trim()}>
            Log decision
          </button>
        </form>
        {[...decisions]
          .sort((a, b) => b.date.localeCompare(a.date))
          .slice(0, 20)
          .map((d) => (
            <div key={d.id} className="past-entry">
              <small>{relativeDay(d.date)}</small>
              <p>
                <b>{d.decision}</b>
                {d.why && ` · ${d.why}`}
              </p>
            </div>
          ))}
        <p className="settings-note">Writing down why you decided saves long debates later.</p>
      </Card>

      <Sheet
        open={editing !== null}
        title={editing === 'new' ? 'Add a person' : 'Person'}
        onClose={() => setEditing(null)}
      >
        <PersonForm
          key={editing === 'new' ? 'new' : editing?.id}
          person={editing === 'new' ? null : editing}
          onDone={() => setEditing(null)}
        />
      </Sheet>
    </>
  );
}

function PersonForm({ person, onDone }: { person: Person | null; onDone: () => void }) {
  const { save, remove } = usePeople.getState();
  const [p, setP] = useState<Omit<Person, 'id'>>(
    person ?? { name: '', role: '', next: '', every: 14, notes: '', agenda: '' },
  );
  const set = (change: Partial<Person>) => setP((cur) => ({ ...cur, ...change }));

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!p.name.trim()) return;
        save({ ...p, id: person?.id, name: p.name.trim() });
        onDone();
      }}
    >
      <div className="field-row">
        <label className="field">
          Name
          <input
            value={p.name}
            onChange={(e) => set({ name: e.target.value })}
            autoFocus
            required
          />
        </label>
        <label className="field">
          Role
          <input
            value={p.role}
            onChange={(e) => set({ role: e.target.value })}
            placeholder="Developer"
          />
        </label>
      </div>
      <div className="field-row">
        <label className="field">
          Next 1:1
          <input type="date" value={p.next} onChange={(e) => set({ next: e.target.value })} />
        </label>
        <label className="field">
          Every (days)
          <input
            inputMode="numeric"
            value={p.every || ''}
            onChange={(e) => set({ every: Number(e.target.value.replace(/\D/g, '')) || 0 })}
          />
        </label>
      </div>
      <label className="field">
        Bring up next time
        <textarea
          rows={3}
          value={p.agenda}
          onChange={(e) => set({ agenda: e.target.value })}
          placeholder={'Feedback on the demo\nCareer goals'}
        />
      </label>
      <label className="field">
        Notes
        <textarea
          rows={4}
          value={p.notes}
          onChange={(e) => set({ notes: e.target.value })}
          placeholder="Strengths, what motivates them, past conversations"
        />
      </label>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <button type="submit" className="btn">
          Save
        </button>
        {person && (
          <button
            type="button"
            className="btn danger"
            onClick={() => {
              remove(person.id);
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
