import { FileActions } from '@/components/FileActions';
import { exportNotes, importNotes } from '@/features/io/pageFiles';
import { useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router';
import { Pin, Plus, Search } from 'lucide-react';
import { PageHeader } from '@/components/PageHeader';
import { Sheet } from '@/components/Sheet';
import { filterNotes, NOTE_COLORS, useNotesStore, type Note } from './notesStore';
import { Empty } from '@/components/Empty';
import './NotesPage.css';

export function NotesPage() {
  const notes = useNotesStore((s) => s.notes);
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<Note | null>(null);
  const [creating, setCreating] = useState(false);
  const [params, setParams] = useSearchParams();
  const newFromLink = params.get('new') === 'note';

  const list = filterNotes(notes, query);

  return (
    <>
      <PageHeader
        title="Notes"
        subtitle={`${notes.length} note${notes.length === 1 ? '' : 's'}`}
        actions={
          <button type="button" className="btn" onClick={() => setCreating(true)}>
            <Plus size={18} aria-hidden /> New
          </button>
        }
      />
      <div className="page-files">
        <FileActions
          exports={[{ label: 'All notes (.md)', run: exportNotes }]}
          imports={[
            { label: 'Notes from .md or .txt', accept: '.md,.markdown,.txt', read: importNotes },
          ]}
        />
      </div>

      {notes.length > 0 && (
        <label className="search-box">
          <Search size={18} aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search notes"
            aria-label="Search notes"
          />
        </label>
      )}

      {notes.length === 0 && (
        <Empty sticker="bulb">
          Ideas, lists, things to remember. Tap New to write your first note.
        </Empty>
      )}
      {notes.length > 0 && list.length === 0 && (
        <Empty sticker="bulb">No notes match “{query}”.</Empty>
      )}

      <div className="notes-grid">
        {list.map((n) => (
          <button
            key={n.id}
            type="button"
            className="note-card"
            style={{ '--note': n.color } as React.CSSProperties}
            onClick={() => setEditing(n)}
          >
            {n.pinned && <Pin size={14} className="note-pin" aria-label="Pinned" />}
            {n.title && <b>{n.title}</b>}
            <p>{n.body}</p>
            <small>
              {new Date(n.updated).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
            </small>
          </button>
        ))}
      </div>

      <Sheet
        open={creating || newFromLink || editing !== null}
        title={editing ? 'Edit note' : 'New note'}
        onClose={() => {
          setCreating(false);
          setEditing(null);
          if (newFromLink) setParams({}, { replace: true });
        }}
      >
        <NoteForm
          key={editing?.id ?? 'new'}
          note={editing}
          onDone={() => {
            setCreating(false);
            setEditing(null);
            if (newFromLink) setParams({}, { replace: true });
          }}
        />
      </Sheet>
    </>
  );
}

function NoteForm({ note, onDone }: { note: Note | null; onDone: () => void }) {
  const { addNote, updateNote, removeNote } = useNotesStore.getState();
  const [title, setTitle] = useState(note?.title ?? '');
  const [body, setBody] = useState(note?.body ?? '');
  // New notes take the next colour, so the board doesn't end up all one shade.
  const [color, setColor] = useState(
    () => note?.color ?? NOTE_COLORS[useNotesStore.getState().notes.length % NOTE_COLORS.length],
  );
  const [pinned, setPinned] = useState(note?.pinned ?? false);

  const save = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() && !body.trim()) return onDone();
    const fields = { title: title.trim(), body: body.trim(), color, pinned };
    if (note) updateNote(note.id, fields);
    else addNote(fields);
    onDone();
  };

  return (
    <form onSubmit={save}>
      <label className="field">
        Title
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Optional" />
      </label>
      <label className="field">
        Note
        <textarea rows={8} value={body} onChange={(e) => setBody(e.target.value)} autoFocus />
      </label>
      <div className="field-row">
        <div className="field">
          Colour
          <div className="swatches" role="radiogroup" aria-label="Colour">
            {NOTE_COLORS.map((c) => (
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
        <label className="field check-field">
          <input type="checkbox" checked={pinned} onChange={(e) => setPinned(e.target.checked)} />
          Pin to top
        </label>
      </div>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <button type="submit" className="btn">
          Save
        </button>
        {note && (
          <button
            type="button"
            className="btn danger"
            onClick={() => {
              removeNote(note.id);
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
