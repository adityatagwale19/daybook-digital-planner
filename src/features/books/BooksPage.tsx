import { FileActions } from '@/components/FileActions';
import { exportBooks, importBooks } from '@/features/io/pageFiles';
import { useState, type FormEvent } from 'react';
import { Plus, Star, Trash2 } from 'lucide-react';
import { Card } from '@/components/Card';
import { PageHeader } from '@/components/PageHeader';
import { Sheet } from '@/components/Sheet';
import { today } from '@/lib/date';
import { useStoreReady } from '@/lib/storage/createCollection';
import { finishedIn, progressOf, SPINES, useBooks, type Book, type BookStatus } from './booksStore';
import { useWellbeing } from '@/features/wellbeing/wellbeingStore';
import './BooksPage.css';

const TABS: { id: BookStatus; label: string }[] = [
  { id: 'reading', label: 'Reading' },
  { id: 'want', label: 'Want to read' },
  { id: 'done', label: 'Finished' },
];

/** A bookshelf: what you're reading, what's next and what you finished, with a yearly goal. */
export function BooksPage() {
  const ready = useStoreReady(useBooks);
  const { items, save, patch, remove } = useBooks();
  const [tab, setTab] = useState<BookStatus>('reading');
  const [adding, setAdding] = useState(false);
  const goal = useWellbeing((s) => s.readingGoal);
  const setPrefs = useWellbeing((s) => s.setPrefs);
  if (!ready) return null;

  const year = new Date().getFullYear();
  const done = finishedIn(items, year).length;
  const shelf = items.filter((b) => b.status === tab).sort((a, b) => b.created - a.created);

  const finish = (b: Book) =>
    patch(b.id, { status: 'done', finished: today(), page: b.pages || b.page });

  return (
    <>
      <PageHeader
        title="Bookshelf"
        subtitle={`${done} finished in ${year}`}
        actions={
          <button type="button" className="btn" onClick={() => setAdding(true)}>
            <Plus size={18} aria-hidden /> Book
          </button>
        }
      />
      <div className="page-files">
        <FileActions
          exports={[{ label: 'All books (.csv)', run: exportBooks }]}
          imports={[
            { label: 'Books from .csv (Goodreads works)', accept: '.csv', read: importBooks },
          ]}
        />
      </div>

      <Card title={`${year} reading goal`}>
        <div className="shelf" aria-hidden>
          {Array.from({ length: Math.max(goal, done) }, (_, i) => (
            <span
              key={i}
              className={`spine ${i < done ? 'on' : ''}`}
              style={{
                background: i < done ? SPINES[i % SPINES.length] : undefined,
                height: `${46 + ((i * 13) % 18)}px`,
              }}
            />
          ))}
        </div>
        <label className="goal-row">
          <span>
            <b>{done}</b> of
          </span>
          <input
            type="number"
            min={1}
            max={365}
            value={goal}
            aria-label="Books to read this year"
            onChange={(e) =>
              setPrefs({ readingGoal: Math.max(1, Math.min(365, Number(e.target.value) || 1)) })
            }
          />
          <span>books this year</span>
        </label>
      </Card>

      <div className="tag-filter" role="tablist" aria-label="Shelves">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            aria-pressed={tab === t.id}
            className="chip"
            onClick={() => setTab(t.id)}
          >
            {t.label} · {items.filter((b) => b.status === t.id).length}
          </button>
        ))}
      </div>

      {shelf.length === 0 && <p className="settings-note">Nothing here yet.</p>}
      <div className="book-list">
        {shelf.map((b) => (
          <article key={b.id} className="book">
            <span className="book-cover" style={{ background: b.color }}>
              {b.title.slice(0, 1)}
            </span>
            <div className="book-body">
              <b>{b.title}</b>
              {b.author && <small>{b.author}</small>}
              {b.status === 'reading' && (
                <>
                  <div className="goal-bar">
                    <span style={{ width: `${progressOf(b) * 100}%` }} />
                  </div>
                  <label className="page-row">
                    Page
                    <input
                      type="number"
                      min={0}
                      max={b.pages || 9999}
                      value={b.page}
                      aria-label={`Current page of ${b.title}`}
                      onChange={(e) =>
                        patch(b.id, { page: Math.max(0, Number(e.target.value) || 0) })
                      }
                    />
                    {b.pages ? `of ${b.pages}` : ''}
                  </label>
                </>
              )}
              {b.status === 'done' && (
                <div className="stars" role="group" aria-label={`Rating for ${b.title}`}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      aria-label={`${n} star${n > 1 ? 's' : ''}`}
                      aria-pressed={b.rating >= n}
                      onClick={() => patch(b.id, { rating: b.rating === n ? 0 : n })}
                    >
                      <Star size={16} fill={b.rating >= n ? 'currentColor' : 'none'} />
                    </button>
                  ))}
                  {b.finished && <small> · finished {b.finished}</small>}
                </div>
              )}
              <div className="row">
                {b.status === 'want' && (
                  <button
                    type="button"
                    className="link-btn"
                    onClick={() => patch(b.id, { status: 'reading' })}
                  >
                    Start reading
                  </button>
                )}
                {b.status === 'reading' && (
                  <button type="button" className="link-btn" onClick={() => finish(b)}>
                    Finished it
                  </button>
                )}
                <button
                  type="button"
                  className="icon-btn"
                  aria-label={`Remove ${b.title}`}
                  onClick={() => remove(b.id)}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      <AddBook
        open={adding}
        status={tab}
        onClose={() => setAdding(false)}
        onSave={(b) => {
          save({
            ...b,
            id: '',
            color: SPINES[items.length % SPINES.length],
            created: Date.now(),
          } as Book);
          setTab(b.status);
          setAdding(false);
        }}
      />
    </>
  );
}

function AddBook({
  open,
  status,
  onClose,
  onSave,
}: {
  open: boolean;
  status: BookStatus;
  onClose: () => void;
  onSave: (b: Omit<Book, 'id' | 'color' | 'created'>) => void;
}) {
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [pages, setPages] = useState('');
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSave({
      title: title.trim(),
      author: author.trim(),
      status,
      pages: Number(pages) || 0,
      page: 0,
      rating: 0,
      finished: status === 'done' ? today() : null,
      note: '',
    });
    setTitle('');
    setAuthor('');
    setPages('');
  };
  return (
    <Sheet open={open} onClose={onClose} title="Add a book">
      <form onSubmit={submit}>
        <label className="field">
          <span>Title</span>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            maxLength={120}
          />
        </label>
        <label className="field">
          <span>Author</span>
          <input value={author} onChange={(e) => setAuthor(e.target.value)} maxLength={80} />
        </label>
        <label className="field">
          <span>Pages</span>
          <input type="number" min={0} value={pages} onChange={(e) => setPages(e.target.value)} />
        </label>
        <button type="submit" className="btn">
          Add to {TABS.find((t) => t.id === status)?.label}
        </button>
      </form>
    </Sheet>
  );
}
