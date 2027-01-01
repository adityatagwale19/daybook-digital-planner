import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { ImagePlus, Play, Type, X } from 'lucide-react';
import { PageHeader } from '@/components/PageHeader';
import { Sheet } from '@/components/Sheet';
import { AREAS } from '@/features/goals/goalsStore';
import { shrinkImage } from '@/lib/images/imageStore';
import { useImageUrl } from '@/lib/images/useImageUrl';
import { useVisionStore, type VisionTile } from './visionStore';
import { Empty } from '@/components/Empty';
import { DreamArt } from './DreamArt';
import { BoardCanvas } from './board/BoardCanvas';

/** Two ways to see your dreams: a free board you design, and a cinema wall of dream cards. */
export function VisionPage() {
  const [view, setView] = useState<'board' | 'dreams'>('board');
  const tabs = (
    <div className="segmented vision-tabs" role="tablist" aria-label="Vision board view">
      <button
        type="button"
        role="tab"
        aria-selected={view === 'board'}
        aria-pressed={view === 'board'}
        onClick={() => setView('board')}
      >
        My board
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={view === 'dreams'}
        aria-pressed={view === 'dreams'}
        onClick={() => setView('dreams')}
      >
        Dream cards
      </button>
    </div>
  );
  if (view === 'dreams') return <DreamsView tabs={tabs} />;
  return (
    <>
      <PageHeader
        title="Vision board"
        subtitle="Design the life you want, then make it your wallpaper"
        sticker="sparkle"
      />
      {tabs}
      <BoardCanvas />
    </>
  );
}
import './VisionPage.css';

function DreamsView({ tabs }: { tabs: React.ReactNode }) {
  const tiles = useVisionStore((s) => s.tiles);
  const addPhoto = useVisionStore((s) => s.addPhoto);
  const fileInput = useRef<HTMLInputElement>(null);

  const [area, setArea] = useState('All');
  const [editing, setEditing] = useState<VisionTile | null>(null);
  const [addingWords, setAddingWords] = useState(false);
  const [showing, setShowing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const usedAreas = AREAS.map((a) => a.name).filter((a) => tiles.some((t) => t.area === a));
  const visible = tiles.filter((t) => area === 'All' || t.area === area);

  const onFiles = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = [...(e.target.files ?? [])];
    e.target.value = '';
    setError('');
    setBusy(true);
    try {
      for (const f of files.slice(0, 12))
        await addPhoto(await shrinkImage(f), '', area === 'All' ? '' : area);
    } catch {
      setError('That file couldn’t be added. Try a JPG or PNG photo.');
    } finally {
      setBusy(false);
    }
  };

  const now = new Date();
  const year = now.getMonth() === 11 ? now.getFullYear() + 1 : now.getFullYear();
  const words = cloudWords(tiles);

  return (
    <div className="cinema cinema-page">
      <PageHeader
        title="Vision board"
        subtitle="The life you’re building, in pictures and words"
        actions={
          visible.length > 0 && (
            <button type="button" className="btn ghost" onClick={() => setShowing(true)}>
              <Play size={16} aria-hidden /> Play
            </button>
          )
        }
      />
      {tabs}

      <div className="row vision-actions">
        <button
          type="button"
          className="btn"
          onClick={() => fileInput.current?.click()}
          disabled={busy}
        >
          <ImagePlus size={18} aria-hidden /> {busy ? 'Adding…' : 'Add photos'}
        </button>
        <button type="button" className="btn ghost" onClick={() => setAddingWords(true)}>
          <Type size={18} aria-hidden /> Add words
        </button>
        <input
          ref={fileInput}
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={onFiles}
          aria-label="Photos"
        />
      </div>
      {error && <p className="today-notice">{error}</p>}

      {usedAreas.length > 0 && (
        <div className="tag-filter" role="group" aria-label="Area">
          {['All', ...usedAreas].map((a) => (
            <button
              key={a}
              type="button"
              className="chip"
              aria-pressed={area === a}
              onClick={() => setArea(a)}
            >
              {a}
            </button>
          ))}
        </div>
      )}

      {tiles.length === 0 && (
        <Empty sticker="star">
          Add photos of places, things and people that stand for your goals, and words that remind
          you why. Photos stay on this device.
        </Empty>
      )}

      <div className="vision-grid">
        {visible.map((t) => (
          <Tile key={t.id} tile={t} onOpen={() => setEditing(t)} />
        ))}
      </div>

      <Sheet
        open={editing !== null || addingWords}
        title={editing ? (editing.imageId ? 'Photo' : 'Words') : 'Add words'}
        onClose={() => {
          setEditing(null);
          setAddingWords(false);
        }}
      >
        <TileForm
          key={editing?.id ?? 'new'}
          tile={editing}
          defaultArea={area === 'All' ? '' : area}
          onDone={() => {
            setEditing(null);
            setAddingWords(false);
          }}
        />
      </Sheet>

      <Ticker words={words.slice(0, 6)} />
      <section className="vision-cloud" aria-label={`Manifesting ${year}`}>
        <h2>Manifesting {year}</h2>
        <p className="vision-cloud-words">
          {words.map((w, i) => (
            <span key={`${w}-${i}`} data-size={sizeOf(w, i)} className={i % 7 === 0 ? 'lit' : ''}>
              {w}
            </span>
          ))}
        </p>
      </section>

      {showing && <Slideshow tiles={visible} onClose={() => setShowing(false)} />}
    </div>
  );
}

/** Feelings that belong on every board, mixed in with the person's own words. */
const BASE_WORDS = [
  'Money',
  'Peace',
  'Growth',
  'Health',
  'Kindness',
  'Happiness',
  'Gratitude',
  'Freedom',
  'Joy',
  'Success',
  'Adventure',
  'Wealth',
  'Faith',
  'Courage',
  'Focus',
  'Discipline',
  'Calm',
  'Home',
  'Memories',
  'Consistency',
  'Confidence',
];

function cloudWords(tiles: VisionTile[]): string[] {
  const own = tiles
    .flatMap((t) => [
      t.area,
      t.text.length <= 18 ? t.text : '',
      t.caption.length <= 18 ? t.caption : '',
    ])
    .map((w) => w.trim())
    .filter(Boolean);
  return [...new Set([...own, ...BASE_WORDS])].slice(0, 32);
}

/** A steady but varied mix of sizes, so the cloud looks hand-set rather than random each time. */
const sizeOf = (w: string, i: number) => (w.length * 7 + i * 3) % 4;

/** A strip of big words scrolling past, like the ticker in the reel. */
function Ticker({ words }: { words: string[] }) {
  const line = words.map((w) => w.toUpperCase()).join(' · ');
  return (
    <div className="vision-ticker" aria-hidden>
      <div className="vision-ticker-track">
        <span>{line} · </span>
        <span>{line} · </span>
      </div>
    </div>
  );
}

function Tile({ tile, onOpen }: { tile: VisionTile; onOpen: () => void }) {
  const url = useImageUrl(tile.imageId);
  return (
    <button
      type="button"
      className={`vision-tile ${tile.imageId ? 'is-photo' : 'is-words'}`}
      onClick={onOpen}
    >
      {tile.imageId ? (
        url ? (
          <img src={url} alt={tile.caption || 'Vision board photo'} loading="lazy" />
        ) : (
          <span className="vision-loading" />
        )
      ) : (
        <>
          <DreamArt text={tile.text} area={tile.area} />
          <span className="vision-area">{tile.area || 'Dream'}</span>
          <span className="vision-words">{tile.text}</span>
        </>
      )}
      {tile.caption && <span className="vision-caption">{tile.caption}</span>}
    </button>
  );
}

function TileForm({
  tile,
  defaultArea,
  onDone,
}: {
  tile: VisionTile | null;
  defaultArea: string;
  onDone: () => void;
}) {
  const { addWords, updateTile, removeTile } = useVisionStore.getState();
  const url = useImageUrl(tile?.imageId ?? null);
  const isWords = !tile?.imageId;
  const [text, setText] = useState(tile?.text ?? '');
  const [caption, setCaption] = useState(tile?.caption ?? '');
  const [area, setArea] = useState(tile?.area ?? defaultArea);

  const save = (e: FormEvent) => {
    e.preventDefault();
    if (isWords && !text.trim()) return;
    if (tile) updateTile(tile.id, { text: text.trim(), caption: caption.trim(), area });
    else updateTile(addWords(text, area).id, { caption: caption.trim() });
    onDone();
  };

  return (
    <form onSubmit={save}>
      {url && <img className="vision-big" src={url} alt={caption || 'Vision board photo'} />}
      {isWords && (
        <label className="field">
          Words
          <textarea
            rows={3}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Calm mornings, a home full of books"
            autoFocus
            required
          />
        </label>
      )}
      <label className="field">
        Caption
        <input
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          placeholder="Optional"
        />
      </label>
      <div className="field">
        Area
        <div className="tag-filter" role="radiogroup" aria-label="Area">
          {['', ...AREAS.map((a) => a.name)].map((a) => (
            <button
              key={a || 'none'}
              type="button"
              role="radio"
              aria-checked={area === a}
              className="chip"
              onClick={() => setArea(a)}
            >
              {a || 'None'}
            </button>
          ))}
        </div>
      </div>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <button type="submit" className="btn">
          Save
        </button>
        {tile && (
          <button
            type="button"
            className="btn danger"
            onClick={() => {
              void removeTile(tile.id);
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

/** Full-screen slideshow. Tap or use arrow keys to move; it also moves on its own. */
function Slideshow({ tiles, onClose }: { tiles: VisionTile[]; onClose: () => void }) {
  const [i, setI] = useState(0);
  const current = tiles[i % tiles.length];
  const url = useImageUrl(current?.imageId ?? null);

  useEffect(() => {
    const id = setInterval(() => setI((n) => n + 1), 5000);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') setI((n) => n + 1);
      if (e.key === 'ArrowLeft') setI((n) => (n - 1 + tiles.length) % tiles.length);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      clearInterval(id);
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose, tiles.length]);

  if (!current) return null;

  return (
    <div
      className="slideshow"
      role="dialog"
      aria-modal="true"
      aria-label="Vision board slideshow"
      onClick={() => setI((n) => n + 1)}
    >
      <button
        type="button"
        className="slideshow-close"
        aria-label="Close slideshow"
        onClick={(e) => {
          e.stopPropagation();
          onClose();
        }}
      >
        <X size={24} aria-hidden />
      </button>
      <div key={current.id} className="slide">
        {current.imageId ? (
          url && <img src={url} alt={current.caption || ''} />
        ) : (
          <p className="slide-words">{current.text}</p>
        )}
        {current.caption && <p className="slide-caption">{current.caption}</p>}
      </div>
    </div>
  );
}
