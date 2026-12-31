import { useState, type FormEvent } from 'react';
import { ArrowLeft, Check, Plus, Trash2 } from 'lucide-react';
import { Card } from '@/components/Card';
import { PageHeader } from '@/components/PageHeader';
import { useStoreReady } from '@/lib/storage/createCollection';
import { LIST_TEMPLATES, newItem, parseItem, useListsStore, type List } from './listsStore';
import { Empty } from '@/components/Empty';
import './ListsPage.css';

export function ListsPage() {
  const ready = useStoreReady(useListsStore);
  const lists = useListsStore((s) => s.items);
  const save = useListsStore((s) => s.save);
  const [openId, setOpenId] = useState<string | null>(null);
  const [name, setName] = useState('');

  if (!ready) return null;
  const open = lists.find((l) => l.id === openId);
  if (open) return <ListDetail list={open} onBack={() => setOpenId(null)} />;

  const create = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setOpenId(save({ name: name.trim(), emoji: '📝', items: [], created: Date.now() }).id);
    setName('');
  };

  return (
    <>
      <PageHeader title="Lists" subtitle="Groceries, packing, books, anything" />
      <form className="quick-add" onSubmit={create}>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New list name"
          aria-label="New list name"
        />
        <button type="submit" className="btn" disabled={!name.trim()}>
          <Plus size={18} aria-hidden /> Create
        </button>
      </form>

      {lists.length === 0 && (
        <Card title="Start from a template">
          <div className="suggestions">
            {LIST_TEMPLATES.map((t) => (
              <button
                key={t.name}
                type="button"
                className="chip"
                onClick={() =>
                  setOpenId(
                    save({
                      name: t.name,
                      emoji: t.emoji,
                      items: t.items.map((i) => newItem(i)),
                      created: Date.now(),
                    }).id,
                  )
                }
              >
                {t.emoji} {t.name}
              </button>
            ))}
          </div>
        </Card>
      )}

      <div className="list-grid">
        {lists.map((l) => {
          const done = l.items.filter((i) => i.done).length;
          return (
            <button key={l.id} type="button" className="list-card" onClick={() => setOpenId(l.id)}>
              <b>
                {l.emoji} {l.name}
              </b>
              <small>
                {done} of {l.items.length} done
              </small>
              <div className="goal-bar">
                <span style={{ width: `${l.items.length ? (done / l.items.length) * 100 : 0}%` }} />
              </div>
              <p>
                {l.items
                  .filter((i) => !i.done)
                  .slice(0, 4)
                  .map((i) => i.text)
                  .join(' · ') || 'All done'}
              </p>
            </button>
          );
        })}
      </div>
    </>
  );
}

function ListDetail({ list, onBack }: { list: List; onBack: () => void }) {
  const { patch, remove } = useListsStore.getState();
  const [text, setText] = useState('');
  const setItems = (items: List['items']) => patch(list.id, { items });

  const add = (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    setItems([...list.items, parseItem(text)]);
    setText('');
  };

  const open = list.items.filter((i) => !i.done);
  const done = list.items.filter((i) => i.done);

  return (
    <>
      <button type="button" className="link-btn back-link" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden /> All lists
      </button>
      <PageHeader
        title={`${list.emoji} ${list.name}`}
        subtitle={`${done.length} of ${list.items.length} done`}
      />

      <form className="quick-add" onSubmit={add}>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Add an item, e.g. 2 kg rice"
          aria-label="Add an item"
          autoFocus
        />
        <button type="submit" className="btn" disabled={!text.trim()}>
          Add
        </button>
      </form>

      <Card>
        {list.items.length === 0 && <Empty sticker="check">Nothing on this list yet.</Empty>}
        <ul className="check-list">
          {[...open, ...done].map((i) => (
            <li key={i.id} className={i.done ? 'is-done' : ''}>
              <button
                type="button"
                role="checkbox"
                aria-checked={i.done}
                aria-label={i.text}
                className="task-check"
                onClick={() =>
                  setItems(list.items.map((x) => (x.id === i.id ? { ...x, done: !x.done } : x)))
                }
              >
                {i.done && <Check size={14} strokeWidth={3} aria-hidden />}
              </button>
              <span className="check-text">{i.text}</span>
              {i.qty && (
                <span className="chip">
                  {i.qty} {i.unit}
                </span>
              )}
              <button
                type="button"
                className="icon-btn"
                aria-label={`Remove ${i.text}`}
                onClick={() => setItems(list.items.filter((x) => x.id !== i.id))}
              >
                <Trash2 size={16} aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      </Card>

      <div className="row">
        {done.length > 0 && (
          <button type="button" className="btn ghost" onClick={() => setItems(open)}>
            Clear {done.length} done
          </button>
        )}
        {done.length > 0 && (
          <button
            type="button"
            className="btn ghost"
            onClick={() => setItems(list.items.map((i) => ({ ...i, done: false })))}
          >
            Untick all
          </button>
        )}
        <button
          type="button"
          className="btn danger"
          onClick={() => {
            remove(list.id);
            onBack();
          }}
        >
          Delete list
        </button>
      </div>
    </>
  );
}
