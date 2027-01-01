import { FileActions } from '@/components/FileActions';
import { exportList, importListFile } from '@/features/io/pageFiles';
import { FileDown } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import {
  ArrowDownAZ,
  ArrowLeft,
  Check,
  ChevronRight,
  Copy,
  Pencil,
  Plus,
  RotateCcw,
  Share2,
  Trash2,
  X,
} from 'lucide-react';
import { Card } from '@/components/Card';
import { PageHeader } from '@/components/PageHeader';
import { Reorder } from '@/components/Reorder';
import { Empty } from '@/components/Empty';
import { offerUndo } from '@/features/undo/undoStore';
import { useStoreReady } from '@/lib/storage/createCollection';
import {
  LIST_TEMPLATES,
  newItem,
  parseItem,
  useListsStore,
  type List,
  type ListItem,
} from './listsStore';
import './ListsPage.css';

/** Makes a new list and returns its id. */
const makeList = (name: string, emoji: string, items: ListItem[] = []) =>
  useListsStore.getState().save({ name, emoji, items, created: Date.now() }).id;

const EMOJIS = ['📝', '🛒', '🧳', '📚', '🎬', '🎁', '🏠', '💊', '🍳', '🎯', '💼', '🧹', '✈️', '🎉'];

/** All lists, in your own order. Open one to add, edit, tick and reorder items. */
export function ListsPage() {
  const ready = useStoreReady(useListsStore);
  const lists = useListsStore((s) => s.items);
  const { reorder, remove, addMany } = useListsStore.getState();
  const [openId, setOpenId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [arranging, setArranging] = useState(false);

  if (!ready) return null;
  const open = lists.find((l) => l.id === openId);
  if (open) return <ListDetail list={open} onBack={() => setOpenId(null)} />;

  const create = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setOpenId(makeList(name.trim(), '📝'));
    setName('');
  };
  const fromTemplate = (t: (typeof LIST_TEMPLATES)[number]) =>
    setOpenId(
      makeList(
        t.name,
        t.emoji,
        t.items.map((i) => newItem(i)),
      ),
    );

  return (
    <>
      <PageHeader
        title="Lists"
        subtitle="Groceries, packing, books, anything"
        sticker="list"
        actions={
          lists.length > 1 && (
            <button
              type="button"
              className="btn ghost"
              aria-pressed={arranging}
              onClick={() => setArranging(!arranging)}
            >
              {arranging ? 'Done' : 'Reorder'}
            </button>
          )
        }
      />
      <div className="page-files">
        <FileActions
          imports={[
            {
              label: 'Make a list from a .txt or .csv file',
              accept: '.txt,.md,.csv',
              read: importListFile,
            },
          ]}
        />
      </div>
      <form className="row-form" onSubmit={create}>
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

      <Card title="Start from a template">
        <div className="suggestions">
          {LIST_TEMPLATES.map((t) => (
            <button key={t.name} type="button" className="chip" onClick={() => fromTemplate(t)}>
              {t.emoji} {t.name}
            </button>
          ))}
        </div>
      </Card>

      {lists.length === 0 && (
        <Empty sticker="list">No lists yet. Make one above or start from a template.</Empty>
      )}

      {arranging ? (
        <Card title="Drag to change the order">
          <Reorder
            items={lists}
            label={(l) => l.name}
            onReorder={(next) => reorder(next.map((l) => l.id))}
          >
            {(l) => (
              <>
                <span className="list-row-name">
                  {l.emoji} {l.name}
                </span>
                <button
                  type="button"
                  className="icon-btn"
                  aria-label={`Delete ${l.name}`}
                  onClick={() => {
                    remove(l.id);
                    offerUndo(`Deleted “${l.name}”`, () => addMany([l]));
                  }}
                >
                  <Trash2 size={16} />
                </button>
              </>
            )}
          </Reorder>
        </Card>
      ) : (
        <div className="list-grid">
          {lists.map((l) => {
            const done = l.items.filter((i) => i.done).length;
            return (
              <button
                key={l.id}
                type="button"
                className="list-card"
                onClick={() => setOpenId(l.id)}
              >
                <span className="list-card-head">
                  <b>
                    {l.emoji} {l.name}
                  </b>
                  <ChevronRight size={18} aria-hidden />
                </span>
                <small>
                  {done} of {l.items.length} done
                </small>
                <div className="goal-bar">
                  <i style={{ width: `${l.items.length ? (done / l.items.length) * 100 : 0}%` }} />
                </div>
                <p>
                  {l.items
                    .filter((i) => !i.done)
                    .slice(0, 4)
                    .map((i) => i.text)
                    .join(', ') || (l.items.length ? 'All done' : 'Empty')}
                </p>
              </button>
            );
          })}
        </div>
      )}
    </>
  );
}

/** Plain text of a list, for WhatsApp or notes. */
const asText = (l: List) =>
  `${l.emoji} ${l.name}\n` +
  l.items
    .map(
      (i) =>
        `${i.done ? '✓' : '•'} ${i.text}${i.qty ? ` (${i.qty}${i.unit ? ' ' + i.unit : ''})` : ''}`,
    )
    .join('\n');

function ListDetail({ list, onBack }: { list: List; onBack: () => void }) {
  const { patch, remove, save, addMany } = useListsStore.getState();
  const [text, setText] = useState('');
  const [editing, setEditing] = useState<string | null>(null);
  const [renaming, setRenaming] = useState(false);
  const [notice, setNotice] = useState('');
  const setItems = (items: ListItem[]) => patch(list.id, { items });
  const done = list.items.filter((i) => i.done).length;

  const add = (e: FormEvent) => {
    e.preventDefault();
    // Several items at once: one per line, or separated by commas
    const parts = text
      .split(/\n|,(?![^(]*\))/)
      .map((p) => p.trim())
      .filter(Boolean);
    if (!parts.length) return;
    setItems([...list.items, ...parts.map(parseItem)]);
    setText('');
  };

  const share = async () => {
    const t = asText(list);
    if (navigator.share) {
      try {
        await navigator.share({ title: list.name, text: t });
        return;
      } catch {
        // cancelled: fall back to copying
      }
    }
    await navigator.clipboard?.writeText(t);
    setNotice('Copied. Paste it into WhatsApp or anywhere.');
  };

  return (
    <>
      <button type="button" className="btn ghost back-link" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden /> All lists
      </button>

      <div className="list-title">
        <select
          className="list-emoji"
          value={list.emoji}
          aria-label="List icon"
          onChange={(e) => patch(list.id, { emoji: e.target.value })}
        >
          {[...new Set([list.emoji, ...EMOJIS])].map((e) => (
            <option key={e}>{e}</option>
          ))}
        </select>
        {renaming ? (
          <input
            autoFocus
            defaultValue={list.name}
            aria-label="List name"
            onBlur={(e) => {
              if (e.target.value.trim()) patch(list.id, { name: e.target.value.trim() });
              setRenaming(false);
            }}
            onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
          />
        ) : (
          <h1>{list.name}</h1>
        )}
        <button
          type="button"
          className="icon-btn"
          aria-label="Rename list"
          onClick={() => setRenaming(true)}
        >
          <Pencil size={16} />
        </button>
      </div>
      <p className="hand list-count">
        {done} of {list.items.length} done
      </p>

      <form className="row-form" onSubmit={add}>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Add items: 2 kg rice, milk 1 L, eggs 12"
          aria-label="Add items"
        />
        <button type="submit" className="btn" disabled={!text.trim()}>
          <Plus size={16} /> Add
        </button>
      </form>

      {notice && (
        <p className="grid-notice" role="status">
          {notice}
        </p>
      )}

      <Card>
        {list.items.length === 0 && <Empty sticker="check">Nothing on this list yet.</Empty>}
        <Reorder
          items={list.items}
          label={(i) => i.text}
          onReorder={setItems}
          className="list-items"
        >
          {(i) =>
            editing === i.id ? (
              <ItemEditor
                item={i}
                onSave={(next) => {
                  setItems(list.items.map((x) => (x.id === i.id ? next : x)));
                  setEditing(null);
                }}
                onCancel={() => setEditing(null)}
              />
            ) : (
              <>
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
                <button
                  type="button"
                  className={`list-item-text${i.done ? ' is-done' : ''}`}
                  onClick={() => setEditing(i.id)}
                >
                  {i.text}
                </button>
                {i.qty && (
                  <span className="chip">
                    {i.qty} {i.unit}
                  </span>
                )}
                <button
                  type="button"
                  className="icon-btn"
                  aria-label={`Remove ${i.text}`}
                  onClick={() => {
                    setItems(list.items.filter((x) => x.id !== i.id));
                    offerUndo(`Removed “${i.text}”`, () => {
                      const cur = useListsStore.getState().items.find((l) => l.id === list.id);
                      if (cur) patch(list.id, { items: [...cur.items, i] });
                    });
                  }}
                >
                  <X size={16} aria-hidden />
                </button>
              </>
            )
          }
        </Reorder>
      </Card>

      <div className="list-actions">
        <button type="button" className="btn ghost" onClick={share} disabled={!list.items.length}>
          <Share2 size={16} /> Share
        </button>
        <button
          type="button"
          className="btn ghost"
          disabled={list.items.length < 2}
          onClick={() =>
            setItems(
              [...list.items].sort(
                (a, b) => Number(a.done) - Number(b.done) || a.text.localeCompare(b.text),
              ),
            )
          }
        >
          <ArrowDownAZ size={16} /> Sort A–Z
        </button>
        {done > 0 && (
          <button
            type="button"
            className="btn ghost"
            onClick={() => setItems(list.items.map((i) => ({ ...i, done: false })))}
          >
            <RotateCcw size={16} /> Untick all
          </button>
        )}
        {done > 0 && (
          <button
            type="button"
            className="btn ghost"
            onClick={() => {
              const before = list.items;
              setItems(list.items.filter((i) => !i.done));
              offerUndo(`Cleared ${done} done`, () => patch(list.id, { items: before }));
            }}
          >
            Clear {done} done
          </button>
        )}
        <button
          type="button"
          className="btn ghost"
          onClick={() => {
            save({
              ...list,
              id: undefined,
              name: `${list.name} (copy)`,
              items: list.items.map((i) => ({ ...i, id: crypto.randomUUID(), done: false })),
              created: Date.now(),
            });
            setNotice('Copy made. Find it under All lists.');
          }}
        >
          <Copy size={16} /> Duplicate
        </button>
        <button type="button" className="btn ghost" onClick={() => void exportList(list)}>
          <FileDown size={16} /> Save as text
        </button>
        <button
          type="button"
          className="btn ghost danger-text"
          onClick={() => {
            remove(list.id);
            offerUndo(`Deleted “${list.name}”`, () => addMany([list]));
            onBack();
          }}
        >
          <Trash2 size={16} /> Delete list
        </button>
      </div>
    </>
  );
}

function ItemEditor({
  item,
  onSave,
  onCancel,
}: {
  item: ListItem;
  onSave: (i: ListItem) => void;
  onCancel: () => void;
}) {
  const [text, setText] = useState(item.text);
  const [qty, setQty] = useState(item.qty);
  const [unit, setUnit] = useState(item.unit);
  return (
    <form
      className="list-edit"
      onSubmit={(e) => {
        e.preventDefault();
        if (text.trim()) onSave({ ...item, text: text.trim(), qty: qty.trim(), unit: unit.trim() });
      }}
    >
      <input autoFocus value={text} aria-label="Item" onChange={(e) => setText(e.target.value)} />
      <input
        value={qty}
        aria-label="Quantity"
        placeholder="Qty"
        onChange={(e) => setQty(e.target.value)}
      />
      <input
        value={unit}
        aria-label="Unit"
        placeholder="Unit"
        list="list-units"
        onChange={(e) => setUnit(e.target.value)}
      />
      <datalist id="list-units">
        {['kg', 'g', 'L', 'ml', 'pcs', 'dozen', 'packet', 'box', 'bottle'].map((u) => (
          <option key={u} value={u} />
        ))}
      </datalist>
      <button type="submit" className="icon-btn" aria-label="Save">
        <Check size={16} />
      </button>
      <button type="button" className="icon-btn" aria-label="Cancel" onClick={onCancel}>
        <X size={16} />
      </button>
    </form>
  );
}
