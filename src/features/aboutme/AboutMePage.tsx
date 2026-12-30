import { useState, type FormEvent } from 'react';
import { ArrowRight, Check, Trash2 } from 'lucide-react';
import { Card } from '@/components/Card';
import { PageHeader } from '@/components/PageHeader';
import { useStoreReady } from '@/lib/storage/createCollection';
import { CURRENTLY, useAboutMe, VALUE_IDEAS } from './aboutMeStore';

export function AboutMePage() {
  const ready = useStoreReady(useAboutMe);
  const me = useAboutMe();
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [aff, setAff] = useState('');
  if (!ready) return null;

  const addChange = (e: FormEvent) => {
    e.preventDefault();
    if (!from.trim() || !to.trim()) return;
    me.update({
      changes: [
        ...me.changes,
        { id: crypto.randomUUID(), from: from.trim(), to: to.trim(), done: false },
      ],
    });
    setFrom('');
    setTo('');
  };

  return (
    <>
      <PageHeader
        title="Who I’m becoming"
        subtitle="Your identity, values and the changes you’re making"
      />

      <Card title="I am becoming someone who…">
        <textarea
          rows={3}
          value={me.identity}
          onChange={(e) => me.update({ identity: e.target.value })}
          placeholder="…keeps promises to myself, stays calm under pressure and shows up for my family."
          aria-label="Identity statement"
        />
        <p className="settings-note">
          Habits stick better when they come from who you want to be, not just what you want to get.
        </p>
      </Card>

      <Card title="Currently">
        <div className="currently">
          {CURRENTLY.map(({ key, label }) => (
            <label key={key} className="field">
              <span>{label}</span>
              <input
                value={me.currently?.[key] ?? ''}
                maxLength={80}
                onChange={(e) =>
                  me.update({ currently: { ...me.currently, [key]: e.target.value } })
                }
              />
            </label>
          ))}
        </div>
      </Card>

      <Card title="What matters most to me">
        <div className="tag-filter wrap" role="group" aria-label="Values">
          {[...new Set([...VALUE_IDEAS, ...me.values])].map((v) => (
            <button
              key={v}
              type="button"
              className="chip"
              aria-pressed={me.values.includes(v)}
              onClick={() =>
                me.update({
                  values: me.values.includes(v)
                    ? me.values.filter((x) => x !== v)
                    : [...me.values, v],
                })
              }
            >
              {v}
            </button>
          ))}
        </div>
        <p className="settings-note">
          Pick three to five. When a choice is hard, check it against these.
        </p>
      </Card>

      <Card title="From → to">
        {me.changes.map((c) => (
          <div key={c.id} className={`change ${c.done ? 'is-done' : ''}`}>
            <button
              type="button"
              role="checkbox"
              aria-checked={c.done}
              aria-label={`Changed: ${c.to}`}
              className="task-check"
              onClick={() =>
                me.update({
                  changes: me.changes.map((x) => (x.id === c.id ? { ...x, done: !x.done } : x)),
                })
              }
            >
              {c.done && <Check size={14} strokeWidth={3} aria-hidden />}
            </button>
            <span className="change-from">{c.from}</span>
            <ArrowRight size={14} aria-hidden />
            <span className="change-to">{c.to}</span>
            <button
              type="button"
              className="icon-btn"
              aria-label="Remove"
              onClick={() => me.update({ changes: me.changes.filter((x) => x.id !== c.id) })}
            >
              <Trash2 size={14} aria-hidden />
            </button>
          </div>
        ))}
        <form onSubmit={addChange}>
          <div className="field-row">
            <label className="field">
              From
              <input
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                placeholder="Reacting in anger"
              />
            </label>
            <label className="field">
              To
              <input
                value={to}
                onChange={(e) => setTo(e.target.value)}
                placeholder="Pausing before replying"
              />
            </label>
          </div>
          <button type="submit" className="btn ghost" disabled={!from.trim() || !to.trim()}>
            Add change
          </button>
        </form>
      </Card>

      <Card title="Affirmations">
        {me.affirmations.map((a) => (
          <div key={a} className="check-list-row">
            <span>“{a}”</span>
            <button
              type="button"
              className="icon-btn"
              aria-label="Remove affirmation"
              onClick={() => me.update({ affirmations: me.affirmations.filter((x) => x !== a) })}
            >
              <Trash2 size={14} aria-hidden />
            </button>
          </div>
        ))}
        <form
          className="quick-add"
          onSubmit={(e) => {
            e.preventDefault();
            if (!aff.trim()) return;
            me.update({ affirmations: [...me.affirmations, aff.trim()] });
            setAff('');
          }}
        >
          <input
            value={aff}
            onChange={(e) => setAff(e.target.value)}
            placeholder="I finish what I start."
            aria-label="Add an affirmation"
          />
          <button type="submit" className="btn" disabled={!aff.trim()}>
            Add
          </button>
        </form>
      </Card>
    </>
  );
}
