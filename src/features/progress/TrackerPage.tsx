import type { ReactNode } from 'react';
import { useState, type FormEvent } from 'react';
import { Check, ExternalLink, Plus } from 'lucide-react';
import { PageHeader } from '@/components/PageHeader';
import { Sheet } from '@/components/Sheet';
import { daysBetween, parseYmd, today } from '@/lib/date';
import { useStoreReady } from '@/lib/storage/createCollection';
import { partsFromLines, perDay, trackerProgress, type Tracker } from './trackers';
import type { useSubjects } from './trackers';
import { Empty } from '@/components/Empty';
import './TrackerPage.css';

interface Props {
  store: typeof useSubjects;
  title: string;
  subtitle: string;
  /** "subject", "course" */
  noun: string;
  /** "topic", "lesson" */
  partNoun: string;
  dueLabel: string;
  placeholder: string;
  partsPlaceholder: string;
  empty: string;
  /** Shown under the page title, e.g. the Study page's tabs. */
  tabs?: ReactNode;
}

/** Shared page for Study (subjects and exams) and Learning (courses and books). */
export function TrackerPage(props: Props) {
  const { store, title, subtitle, noun, partNoun } = props;
  const ready = useStoreReady(store);
  const items = store((s) => s.items);
  const patch = store((s) => s.patch);
  const [editing, setEditing] = useState<Tracker | 'new' | null>(null);
  if (!ready) return null;

  const day = today();
  const sorted = [...items].sort((a, b) => (a.due || '9999').localeCompare(b.due || '9999'));

  return (
    <>
      <PageHeader
        title={title}
        subtitle={subtitle}
        actions={
          <button type="button" className="btn" onClick={() => setEditing('new')}>
            <Plus size={18} aria-hidden /> New
          </button>
        }
      />
      {props.tabs}
      {items.length === 0 && <Empty sticker="rocket">{props.empty}</Empty>}

      <div className="goal-grid">
        {sorted.map((t) => {
          const pct = Math.round(trackerProgress(t) * 100);
          const left = t.due ? daysBetween(day, t.due) : null;
          const need = left !== null ? perDay(t, left) : null;
          return (
            <article key={t.id} className="goal tracker">
              <button type="button" className="goal-head" onClick={() => setEditing(t)}>
                <b>{t.title}</b>
                {t.due && (
                  <span
                    className={`tracker-due ${left !== null && left <= 7 && left >= 0 ? 'is-soon' : ''}`}
                  >
                    {props.dueLabel}:{' '}
                    {parseYmd(t.due).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                    })}
                    {left !== null &&
                      (left > 0 ? ` · ${left} days left` : left === 0 ? ' · today' : ' · passed')}
                  </span>
                )}
              </button>
              <div
                className="goal-bar"
                role="progressbar"
                aria-label={`${t.title} progress`}
                aria-valuenow={pct}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <span style={{ width: `${pct}%` }} />
              </div>
              <p className="goal-meta">
                <span>
                  {t.parts.filter((p) => p.done).length}/{t.parts.length} {partNoun}s
                </span>
                {need && <span>About {need} a day to finish in time</span>}
              </p>
              <ul className="steps">
                {t.parts.slice(0, 12).map((p) => (
                  <li key={p.id}>
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={p.done}
                      className="step"
                      onClick={() =>
                        patch(t.id, {
                          parts: t.parts.map((x) => (x.id === p.id ? { ...x, done: !x.done } : x)),
                        })
                      }
                    >
                      <span className="step-box">
                        {p.done && <Check size={12} strokeWidth={3} aria-hidden />}
                      </span>
                      {p.title}
                    </button>
                  </li>
                ))}
              </ul>
              {t.parts.length > 12 && (
                <button type="button" className="link-btn" onClick={() => setEditing(t)}>
                  +{t.parts.length - 12} more
                </button>
              )}
              {t.link && (
                <a
                  className="link-btn goal-to-task"
                  href={t.link}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ExternalLink size={14} aria-hidden /> Open {noun}
                </a>
              )}
            </article>
          );
        })}
      </div>

      <Sheet
        open={editing !== null}
        title={editing === 'new' ? `New ${noun}` : `Edit ${noun}`}
        onClose={() => setEditing(null)}
      >
        <TrackerForm
          key={editing === 'new' ? 'new' : editing?.id}
          {...props}
          item={editing === 'new' ? null : editing}
          onDone={() => setEditing(null)}
        />
      </Sheet>
    </>
  );
}

function TrackerForm({
  store,
  item,
  onDone,
  noun,
  partNoun,
  dueLabel,
  placeholder,
  partsPlaceholder,
}: Props & { item: Tracker | null; onDone: () => void }) {
  const { save, remove } = store.getState();
  const [title, setTitle] = useState(item?.title ?? '');
  const [due, setDue] = useState(item?.due ?? '');
  const [link, setLink] = useState(item?.link ?? '');
  const [notes, setNotes] = useState(item?.notes ?? '');
  const [parts, setParts] = useState(item?.parts.map((p) => p.title).join('\n') ?? '');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    // Only allow web links, so a pasted "javascript:" can never run.
    const safeLink = /^https?:\/\//i.test(link.trim()) ? link.trim() : '';
    save({
      id: item?.id,
      title: title.trim(),
      due,
      link: safeLink,
      notes,
      parts: partsFromLines(parts.split('\n'), item?.parts ?? []),
      created: item?.created ?? Date.now(),
    });
    onDone();
  };

  return (
    <form onSubmit={submit}>
      <label className="field">
        {noun[0].toUpperCase() + noun.slice(1)}
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={placeholder}
          autoFocus
          required
        />
      </label>
      <div className="field-row">
        <label className="field">
          {dueLabel}
          <input type="date" value={due} onChange={(e) => setDue(e.target.value)} />
        </label>
        <label className="field">
          Link
          <input
            type="url"
            value={link}
            onChange={(e) => setLink(e.target.value)}
            placeholder="https://"
          />
        </label>
      </div>
      <label className="field">
        {partNoun[0].toUpperCase() + partNoun.slice(1)}s, one per line
        <textarea
          rows={7}
          value={parts}
          onChange={(e) => setParts(e.target.value)}
          placeholder={partsPlaceholder}
        />
      </label>
      <label className="field">
        Notes
        <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
      </label>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <button type="submit" className="btn">
          Save
        </button>
        {item && (
          <button
            type="button"
            className="btn danger"
            onClick={() => {
              remove(item.id);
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
