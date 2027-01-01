import { offerUndo } from '@/features/undo/undoStore';
import { useState, type FormEvent } from 'react';
import { CheckSquare, Flag, Pin, Trash2 } from 'lucide-react';
import { PageHeader } from '@/components/PageHeader';
import { Empty } from '@/components/Empty';
import { useStoreReady } from '@/lib/storage/createCollection';
import { NOTE_COLORS, useIdeas } from './ideasStore';
import { useTasksStore } from '@/features/tasks/tasksStore';
import { useGoalsStore } from '@/features/goals/goalsStore';
import './IdeasPage.css';

/*
 * A board of sticky notes for ideas that pop into your head. Dump them fast, pin the good
 * ones, and turn any idea into a task or a goal in one tap.
 */

/** A slight, steady tilt per note, so the board looks hand-stuck. */
const tilt = (id: string) => ((id.charCodeAt(0) + id.charCodeAt(1)) % 5) - 2;

export function IdeasPage() {
  const ready = useStoreReady(useIdeas);
  const { items, save, remove, patch } = useIdeas();
  const addTask = useTasksStore((s) => s.addTask);
  const saveGoal = useGoalsStore((s) => s.saveGoal);
  const [text, setText] = useState('');
  const [tag, setTag] = useState('');
  const [color, setColor] = useState(NOTE_COLORS[0]);
  const [filter, setFilter] = useState('All');
  const [notice, setNotice] = useState('');

  if (!ready) return null;
  const tags = [...new Set(items.map((i) => i.tag).filter(Boolean))];
  const shown = items
    .filter((i) => filter === 'All' || i.tag === filter)
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.created - a.created);

  const add = (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    save({ text: text.trim(), tag: tag.trim(), color, pinned: false, created: Date.now() });
    setText('');
  };

  return (
    <>
      <PageHeader title="Ideas board" subtitle="Catch it before it flies away" sticker="bulb" />
      <form className="idea-form" onSubmit={add}>
        <textarea
          value={text}
          rows={2}
          maxLength={200}
          placeholder="An idea, a thought, a what-if…"
          aria-label="New idea"
          style={{ background: color }}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) add(e);
          }}
        />
        <div className="idea-form-row">
          <div className="idea-colors" role="radiogroup" aria-label="Note colour">
            {NOTE_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={c === color}
                aria-label={`Colour ${c}`}
                style={{ background: c }}
                onClick={() => setColor(c)}
              />
            ))}
          </div>
          <input
            value={tag}
            maxLength={16}
            placeholder="Tag"
            aria-label="Tag"
            list="idea-tags"
            onChange={(e) => setTag(e.target.value)}
          />
          <datalist id="idea-tags">
            {tags.map((t) => (
              <option key={t} value={t} />
            ))}
          </datalist>
          <button type="submit" className="btn">
            Stick it
          </button>
        </div>
      </form>

      {tags.length > 0 && (
        <div className="tag-filter">
          {['All', ...tags].map((t) => (
            <button
              key={t}
              type="button"
              className="chip"
              aria-pressed={filter === t}
              onClick={() => setFilter(t)}
            >
              {t}
            </button>
          ))}
        </div>
      )}
      {notice && (
        <p className="grid-notice" role="status">
          {notice}
        </p>
      )}
      {items.length === 0 && (
        <Empty sticker="bulb">Dump every idea here. Sort them out later.</Empty>
      )}

      <div className="idea-board">
        {shown.map((i) => (
          <article
            key={i.id}
            className={`idea${i.pinned ? ' pinned' : ''}`}
            style={{ background: i.color, '--tilt': `${tilt(i.id)}deg` } as React.CSSProperties}
          >
            <p>{i.text}</p>
            {i.tag && <span className="idea-tag">#{i.tag}</span>}
            <div className="idea-actions">
              <button
                type="button"
                className="icon-btn"
                aria-pressed={i.pinned}
                aria-label={i.pinned ? 'Unpin' : 'Pin to top'}
                onClick={() => patch(i.id, { pinned: !i.pinned })}
              >
                <Pin size={15} />
              </button>
              <button
                type="button"
                className="icon-btn"
                aria-label="Make it a task"
                title="Make it a task"
                onClick={() => {
                  addTask({ title: i.text.slice(0, 120), tag: i.tag });
                  remove(i.id);
                  setNotice('Moved to your To-do.');
                }}
              >
                <CheckSquare size={15} />
              </button>
              <button
                type="button"
                className="icon-btn"
                aria-label="Make it a goal"
                title="Make it a goal"
                onClick={() => {
                  saveGoal({
                    title: i.text.slice(0, 80),
                    why: '',
                    area: 'Personal',
                    due: null,
                    status: 'active',
                    milestones: [],
                  });
                  remove(i.id);
                  setNotice('Added to your Goals.');
                }}
              >
                <Flag size={15} />
              </button>
              <button
                type="button"
                className="icon-btn"
                aria-label="Delete idea"
                onClick={() => {
                  remove(i.id);
                  offerUndo('Idea deleted', () => useIdeas.getState().addMany([i]));
                }}
              >
                <Trash2 size={15} />
              </button>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
