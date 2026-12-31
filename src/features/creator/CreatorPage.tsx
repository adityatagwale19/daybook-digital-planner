import { useState, type FormEvent } from 'react';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { PageHeader } from '@/components/PageHeader';
import { Sheet } from '@/components/Sheet';
import { relativeDay, today } from '@/lib/date';
import { useStoreReady } from '@/lib/storage/createCollection';
import { Empty } from '@/components/Empty';
import {
  PLATFORMS,
  STAGES,
  stepStage,
  useContent,
  type ContentPiece,
  type Stage,
} from './creatorStore';

export function CreatorPage() {
  const ready = useStoreReady(useContent);
  const items = useContent((s) => s.items);
  const patch = useContent((s) => s.patch);
  const [editing, setEditing] = useState<ContentPiece | 'new' | null>(null);
  if (!ready) return null;

  const postedThisMonth = items.filter(
    (i) => i.stage === 'Posted' && i.date.startsWith(today().slice(0, 7)),
  ).length;

  return (
    <>
      <PageHeader
        title="Creator studio"
        subtitle={`${items.filter((i) => i.stage !== 'Posted').length} in the pipeline · ${postedThisMonth} posted this month`}
        actions={
          <button type="button" className="btn" onClick={() => setEditing('new')}>
            <Plus size={18} aria-hidden /> Idea
          </button>
        }
      />
      {items.length === 0 && (
        <Empty sticker="camera">
          Capture every content idea here, then move it from script to posted.
        </Empty>
      )}
      <div className="board">
        {STAGES.map((stage, si) => {
          const list = items
            .filter((i) => i.stage === stage)
            .sort((a, b) => (a.date || '9').localeCompare(b.date || '9'));
          return (
            <section key={stage} className="board-col" aria-label={stage}>
              <h2 className="board-col-title">
                {stage} <span>{list.length}</span>
              </h2>
              {list.map((c) => (
                <article key={c.id} className="board-card">
                  <button type="button" className="board-card-title" onClick={() => setEditing(c)}>
                    {c.title}
                  </button>
                  <div className="board-card-foot">
                    <span>
                      {c.platform}
                      {c.date && ` · ${relativeDay(c.date)}`}
                    </span>
                    <span className="board-moves">
                      {si > 0 && (
                        <button
                          type="button"
                          className="icon-btn"
                          aria-label={`Move "${c.title}" back`}
                          onClick={() => patch(c.id, { stage: stepStage(c.stage, -1) })}
                        >
                          <ChevronLeft size={16} aria-hidden />
                        </button>
                      )}
                      {si < STAGES.length - 1 && (
                        <button
                          type="button"
                          className="icon-btn"
                          aria-label={`Move "${c.title}" forward`}
                          onClick={() => patch(c.id, { stage: stepStage(c.stage, 1) })}
                        >
                          <ChevronRight size={16} aria-hidden />
                        </button>
                      )}
                    </span>
                  </div>
                </article>
              ))}
            </section>
          );
        })}
      </div>
      <Sheet
        open={editing !== null}
        title={editing === 'new' ? 'New idea' : 'Edit'}
        onClose={() => setEditing(null)}
      >
        <ContentForm
          key={editing === 'new' ? 'new' : editing?.id}
          piece={editing === 'new' ? null : editing}
          onDone={() => setEditing(null)}
        />
      </Sheet>
    </>
  );
}

function ContentForm({ piece, onDone }: { piece: ContentPiece | null; onDone: () => void }) {
  const { save, remove } = useContent.getState();
  const [c, setC] = useState<Omit<ContentPiece, 'id'>>(
    piece ?? {
      title: '',
      stage: 'Idea',
      platform: 'Instagram',
      date: '',
      hook: '',
      notes: '',
      created: 0,
    },
  );
  const set = (change: Partial<ContentPiece>) => setC((cur) => ({ ...cur, ...change }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!c.title.trim()) return;
    save({ ...c, id: piece?.id, title: c.title.trim(), created: c.created || Date.now() });
    onDone();
  };

  return (
    <form onSubmit={submit}>
      <label className="field">
        Idea
        <input
          value={c.title}
          onChange={(e) => set({ title: e.target.value })}
          placeholder="5 money mistakes in your 20s"
          autoFocus
          required
        />
      </label>
      <div className="field-row">
        <label className="field">
          Platform
          <select value={c.platform} onChange={(e) => set({ platform: e.target.value })}>
            {PLATFORMS.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </label>
        <label className="field">
          Stage
          <select value={c.stage} onChange={(e) => set({ stage: e.target.value as Stage })}>
            {STAGES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
      </div>
      <label className="field">
        Post on
        <input type="date" value={c.date} onChange={(e) => set({ date: e.target.value })} />
      </label>
      <label className="field">
        Hook (first line or first 3 seconds)
        <input
          value={c.hook}
          onChange={(e) => set({ hook: e.target.value })}
          placeholder="I wasted ₹2 lakh before I learned this…"
        />
      </label>
      <label className="field">
        Script and notes
        <textarea rows={5} value={c.notes} onChange={(e) => set({ notes: e.target.value })} />
      </label>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <button type="submit" className="btn">
          Save
        </button>
        {piece && (
          <button
            type="button"
            className="btn danger"
            onClick={() => {
              remove(piece.id);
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
