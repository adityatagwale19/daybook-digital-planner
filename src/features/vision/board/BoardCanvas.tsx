import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  ArrowDownToLine,
  ArrowUpToLine,
  Copy,
  Download,
  ImagePlus,
  Lock,
  LockOpen,
  Plus,
  Quote,
  Redo2,
  RotateCw,
  Shapes,
  Smile,
  Sticker as TapeIcon,
  Timer,
  Trash2,
  Type,
  Undo2,
} from 'lucide-react';
import { toPng } from 'html-to-image';
import { saveImage, shrinkImage } from '@/lib/images/imageStore';
import { useVisionStore } from '../visionStore';
import { BoardItemView } from './BoardItemView';
import { FILTERS, SHAPES } from './boardArt';
import {
  BACKGROUNDS,
  FONTS,
  makeItem,
  SIZES,
  useBoard,
  type BackgroundId,
  type BoardItem,
  type FilterId,
  type FontId,
  type ItemKind,
  type MaskId,
  type Orientation,
  type ShapeId,
  type TextFx,
} from './boardStore';
import './BoardCanvas.css';

const STICKERS = [
  '✨',
  '⭐',
  '💛',
  '🔥',
  '🌸',
  '🌿',
  '☀️',
  '🌙',
  '🏆',
  '💰',
  '✈️',
  '🏡',
  '🚗',
  '🏍️',
  '💪',
  '📚',
  '🎯',
  '🙏',
  '🕉️',
  '🪔',
  '🎉',
  '💎',
  '⌚',
  '🧘',
  '🏔️',
  '🌊',
  '☕',
  '📸',
  '💍',
  '👨‍👩‍👧',
];
const COLORS = [
  '#1F1B16',
  '#FFFFFF',
  '#D9F05A',
  '#F6D7A7',
  '#E8678F',
  '#F28A4B',
  '#5B8DEF',
  '#2BB3AA',
  '#6D63C9',
  '#C9A37A',
];

type Gesture = {
  kind: 'move' | 'resize' | 'rotate';
  id: string;
  sx: number;
  sy: number;
  before: BoardItem[];
  start: BoardItem;
  cx: number;
  cy: number;
};

/**
 * The free vision board: drag things anywhere, resize from the corner, rotate from the top
 * handle. Works with a mouse, a finger or the keyboard (arrows move, Delete removes).
 */
export function BoardCanvas() {
  const { pages, cur, setCur, addPage, updatePage, removePage, setItems, undo, redo } = useBoard();
  const p = pages.find((x) => x.id === cur) ?? pages[0];
  const { w: W, h: H } = SIZES[p.orient];
  const wrap = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.3);
  const [sel, setSel] = useState<string | null>(null);
  const [panel, setPanel] = useState<'sticker' | 'shape' | 'dreams' | null>(null);
  const [busy, setBusy] = useState(false);
  const gesture = useRef<Gesture | null>(null);
  const file = useRef<HTMLInputElement>(null);
  const item = p.items.find((i) => i.id === sel) ?? null;
  const tiles = useVisionStore((s) => s.tiles);

  // Fit the board to the space available
  useLayoutEffect(() => {
    const fit = () => {
      const box = wrap.current;
      if (!box) return;
      const maxH = Math.max(360, window.innerHeight * 0.72);
      setScale(Math.min(box.clientWidth / W, maxH / H));
    };
    fit();
    const ro = new ResizeObserver(fit);
    if (wrap.current) ro.observe(wrap.current);
    return () => ro.disconnect();
  }, [W, H]);

  const update = (id: string, change: Partial<BoardItem>, record = true) =>
    setItems(
      p.items.map((i) => (i.id === id ? { ...i, ...change } : i)),
      record,
    );
  const add = (kind: ItemKind, extra: Partial<BoardItem> = {}) => {
    const it = makeItem(kind, p, extra);
    setItems([...p.items, it]);
    setSel(it.id);
    setPanel(null);
  };

  // Drag, resize and rotate follow the pointer anywhere on the page
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const g = gesture.current;
      if (!g) return;
      const dx = (e.clientX - g.sx) / scale;
      const dy = (e.clientY - g.sy) / scale;
      const s = g.start;
      let change: Partial<BoardItem>;
      if (g.kind === 'move') change = { x: s.x + dx, y: s.y + dy };
      else if (g.kind === 'resize') {
        const w = Math.max(40, s.w + dx);
        // Photos, stickers and shapes keep their shape unless Shift is held
        const keep = ['sticker', 'photo', 'shape', 'count'].includes(s.k) && !e.shiftKey;
        change = { w, h: keep ? (w * s.h) / s.w : Math.max(30, s.h + dy) };
      } else {
        const a = (Math.atan2(e.clientY - g.cy, e.clientX - g.cx) * 180) / Math.PI + 90;
        const snapped = Math.round(a / 5) * 5;
        change = { r: Math.abs(snapped % 90) < 4 ? Math.round(snapped / 90) * 90 : Math.round(a) };
      }
      setItems(
        useBoard
          .getState()
          .pages.find((x) => x.id === p.id)!
          .items.map((i) => (i.id === g.id ? { ...i, ...change } : i)),
        false,
      );
    };
    const onUp = () => {
      const g = gesture.current;
      if (!g) return;
      gesture.current = null;
      const now = useBoard.getState().pages.find((x) => x.id === p.id)!.items;
      setItems(now, true, g.before);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [scale, p.id, setItems]);

  // Keyboard: arrows nudge, Delete removes, Ctrl+Z / Ctrl+Y undo and redo
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input, textarea, select')) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        redo();
        return;
      }
      if (!item || item.lock) return;
      const step = e.shiftKey ? 20 : 4;
      const moves: Record<string, Partial<BoardItem>> = {
        ArrowLeft: { x: item.x - step },
        ArrowRight: { x: item.x + step },
        ArrowUp: { y: item.y - step },
        ArrowDown: { y: item.y + step },
      };
      if (moves[e.key]) {
        e.preventDefault();
        update(item.id, moves[e.key]);
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        setItems(p.items.filter((i) => i.id !== item.id));
        setSel(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const begin = (e: React.PointerEvent, it: BoardItem, kind: Gesture['kind']) => {
    e.stopPropagation();
    setSel(it.id);
    if (it.lock) return;
    e.preventDefault();
    const r = (e.currentTarget.closest('.bi') as HTMLElement).getBoundingClientRect();
    gesture.current = {
      kind,
      id: it.id,
      sx: e.clientX,
      sy: e.clientY,
      before: p.items,
      start: it,
      cx: r.left + r.width / 2,
      cy: r.top + r.height / 2,
    };
  };

  const addPhotos = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    const added: BoardItem[] = [];
    let n = 0;
    for (const f of [...files].slice(0, 12)) {
      const blob = await shrinkImage(f, 1600);
      const imageId = crypto.randomUUID();
      await saveImage(imageId, blob);
      const bmp = await createImageBitmap(blob);
      const w = W * 0.42;
      const it = makeItem(
        'photo',
        { ...p, items: [...p.items, ...added] },
        { imageId, w, h: (w * bmp.height) / bmp.width, r: (n % 3) * 4 - 4 },
      );
      bmp.close();
      it.x += n * 30;
      it.y += n * 30;
      added.push(it);
      n++;
    }
    setItems([...p.items, ...added]);
    setSel(added[added.length - 1]?.id ?? null);
    setBusy(false);
  };

  const exportImage = async () => {
    if (!stage.current) return;
    setSel(null);
    setBusy(true);
    await new Promise((r) => setTimeout(r, 60));
    try {
      const url = await toPng(stage.current, {
        width: W,
        height: H,
        pixelRatio: 1,
        style: { transform: 'none' },
      });
      const blob = await (await fetch(url)).blob();
      const f = new File([blob], `daycraft-vision-${p.orient}.png`, { type: 'image/png' });
      if (navigator.canShare?.({ files: [f] })) {
        try {
          await navigator.share({ files: [f], title: p.name });
          return;
        } catch {
          // fall back to download
        }
      }
      const a = document.createElement('a');
      a.href = url;
      a.download = f.name;
      a.click();
    } finally {
      setBusy(false);
    }
  };

  const sorted = [...p.items].sort((a, b) => a.z - b.z);
  const maxZ = Math.max(0, ...p.items.map((i) => i.z));
  const minZ = Math.min(0, ...p.items.map((i) => i.z));

  return (
    <div className="vboard">
      {/* Pages, size, background, undo and export */}
      <div className="vb-bar">
        <select value={p.id} aria-label="Board page" onChange={(e) => setCur(e.target.value)}>
          {pages.map((x) => (
            <option key={x.id} value={x.id}>
              {x.name}
            </option>
          ))}
        </select>
        <button
          type="button"
          className="icon-btn"
          aria-label="New board page"
          title="New page"
          onClick={() => addPage(p.orient)}
        >
          <Plus size={18} />
        </button>
        <select
          value={p.orient}
          aria-label="Board size"
          onChange={(e) => updatePage(p.id, { orient: e.target.value as Orientation })}
        >
          {(Object.keys(SIZES) as Orientation[]).map((o) => (
            <option key={o} value={o}>
              {SIZES[o].label}
            </option>
          ))}
        </select>
        <select
          value={p.bg}
          aria-label="Background"
          onChange={(e) => updatePage(p.id, { bg: e.target.value as BackgroundId })}
        >
          {(Object.keys(BACKGROUNDS) as BackgroundId[]).map((b) => (
            <option key={b} value={b}>
              {BACKGROUNDS[b].label}
            </option>
          ))}
        </select>
        <span className="vb-bar-gap" />
        <button
          type="button"
          className="icon-btn"
          aria-label="Undo"
          title="Undo (Ctrl+Z)"
          onClick={undo}
        >
          <Undo2 size={18} />
        </button>
        <button type="button" className="icon-btn" aria-label="Redo" title="Redo" onClick={redo}>
          <Redo2 size={18} />
        </button>
        <button type="button" className="btn" onClick={exportImage} disabled={busy}>
          <Download size={16} /> Save as image
        </button>
      </div>

      {/* Add things */}
      <div className="vb-add" role="toolbar" aria-label="Add to board">
        <button type="button" onClick={() => file.current?.click()} disabled={busy}>
          <ImagePlus size={18} /> Photo
        </button>
        <button type="button" onClick={() => add('text')}>
          <Type size={18} /> Words
        </button>
        <button type="button" onClick={() => add('quote')}>
          <Quote size={18} /> Quote
        </button>
        <button
          type="button"
          aria-pressed={panel === 'sticker'}
          onClick={() => setPanel(panel === 'sticker' ? null : 'sticker')}
        >
          <Smile size={18} /> Sticker
        </button>
        <button
          type="button"
          aria-pressed={panel === 'shape'}
          onClick={() => setPanel(panel === 'shape' ? null : 'shape')}
        >
          <Shapes size={18} /> Shape
        </button>
        <button type="button" onClick={() => add('tape')}>
          <TapeIcon size={18} /> Tape
        </button>
        <button type="button" onClick={() => add('count')}>
          <Timer size={18} /> Countdown
        </button>
        {tiles.length > 0 && (
          <button
            type="button"
            aria-pressed={panel === 'dreams'}
            onClick={() => setPanel(panel === 'dreams' ? null : 'dreams')}
          >
            ★ My dreams
          </button>
        )}
        <input
          ref={file}
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={(e) => addPhotos(e.target.files).then(() => (e.target.value = ''))}
        />
      </div>
      {panel === 'sticker' && (
        <div className="vb-picker">
          {STICKERS.map((s) => (
            <button
              key={s}
              type="button"
              aria-label={`Sticker ${s}`}
              onClick={() => add('sticker', { text: s })}
            >
              {s}
            </button>
          ))}
        </div>
      )}
      {panel === 'shape' && (
        <div className="vb-picker">
          {(Object.keys(SHAPES) as ShapeId[]).map((s) => (
            <button
              key={s}
              type="button"
              aria-label={`Shape ${s}`}
              onClick={() => add('shape', { shape: s, h: s === 'line' ? 40 : 220 })}
            >
              <svg viewBox="0 0 100 100" width="28" height="28" preserveAspectRatio="none">
                <path d={SHAPES[s]} fill="currentColor" />
              </svg>
            </button>
          ))}
        </div>
      )}
      {panel === 'dreams' && (
        <div className="vb-picker vb-dreams">
          {tiles.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() =>
                t.imageId
                  ? add('photo', { imageId: t.imageId, text: t.caption })
                  : add('text', { text: t.text, size: 52 })
              }
            >
              {t.imageId ? `📷 ${t.caption || 'Photo'}` : t.text}
            </button>
          ))}
        </div>
      )}

      {/* The board */}
      <div ref={wrap} className="vb-wrap" onPointerDown={() => setSel(null)}>
        <div className="vb-fit" style={{ width: W * scale, height: H * scale }}>
          <div
            ref={stage}
            className="vb-stage"
            style={{
              width: W,
              height: H,
              transform: `scale(${scale})`,
              background: BACKGROUNDS[p.bg].css,
            }}
          >
            {sorted.map((it) => (
              <div
                key={it.id}
                className={`bi k-${it.k}${sel === it.id ? ' is-sel' : ''}${it.lock ? ' is-locked' : ''}`}
                style={{
                  left: it.x,
                  top: it.y,
                  width: it.w,
                  height: it.h,
                  transform: `rotate(${it.r}deg)`,
                  opacity: it.op,
                  zIndex: it.z,
                }}
                onPointerDown={(e) => begin(e, it, 'move')}
                onDoubleClick={() =>
                  (it.k === 'text' || it.k === 'quote') &&
                  document.getElementById('board-text')?.focus()
                }
              >
                <BoardItemView item={it} />
                {sel === it.id && !it.lock && (
                  <>
                    <span
                      className="bi-handle bi-resize"
                      style={{ transform: `scale(${1 / scale})` }}
                      onPointerDown={(e) => begin(e, it, 'resize')}
                      aria-hidden
                    />
                    <span
                      className="bi-handle bi-rotate"
                      style={{ transform: `translateX(-50%) scale(${1 / scale})` }}
                      onPointerDown={(e) => begin(e, it, 'rotate')}
                      aria-hidden
                    >
                      <RotateCw size={14} />
                    </span>
                  </>
                )}
              </div>
            ))}
            {p.items.length === 0 && (
              <div className="vb-empty">
                <b>Your vision board</b>
                <span>
                  Add photos of the life you want, words, quotes and stickers. Drag them anywhere.
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* What you can change on the selected thing */}
      {item ? (
        <div className="vb-inspect">
          <div className="vb-inspect-row">
            <button
              type="button"
              className="icon-btn"
              aria-label="Bring to front"
              title="Bring to front"
              onClick={() => update(item.id, { z: maxZ + 1 })}
            >
              <ArrowUpToLine size={17} />
            </button>
            <button
              type="button"
              className="icon-btn"
              aria-label="Send to back"
              title="Send to back"
              onClick={() => update(item.id, { z: minZ - 1 })}
            >
              <ArrowDownToLine size={17} />
            </button>
            <button
              type="button"
              className="icon-btn"
              aria-label="Duplicate"
              title="Duplicate"
              onClick={() => {
                const copy = {
                  ...item,
                  id: crypto.randomUUID(),
                  x: item.x + 30,
                  y: item.y + 30,
                  z: maxZ + 1,
                };
                setItems([...p.items, copy]);
                setSel(copy.id);
              }}
            >
              <Copy size={17} />
            </button>
            <button
              type="button"
              className="icon-btn"
              aria-pressed={!!item.lock}
              aria-label={item.lock ? 'Unlock' : 'Lock in place'}
              title={item.lock ? 'Unlock' : 'Lock in place'}
              onClick={() => update(item.id, { lock: !item.lock })}
            >
              {item.lock ? <Lock size={17} /> : <LockOpen size={17} />}
            </button>
            <label className="vb-range">
              Opacity
              <input
                type="range"
                min={0.1}
                max={1}
                step={0.05}
                value={item.op}
                onChange={(e) => update(item.id, { op: Number(e.target.value) }, false)}
              />
            </label>
            <button
              type="button"
              className="icon-btn danger-text"
              aria-label="Delete"
              title="Delete"
              onClick={() => {
                setItems(p.items.filter((i) => i.id !== item.id));
                setSel(null);
              }}
            >
              <Trash2 size={17} />
            </button>
          </div>

          {(item.k === 'text' ||
            item.k === 'quote' ||
            item.k === 'count' ||
            (item.k === 'photo' && item.mask === 'polaroid')) && (
            <textarea
              id="board-text"
              rows={item.k === 'quote' ? 3 : 2}
              value={item.text ?? ''}
              aria-label="Text"
              placeholder={item.k === 'photo' ? 'Caption under the photo' : 'Your words'}
              onChange={(e) => update(item.id, { text: e.target.value }, false)}
            />
          )}
          {item.k === 'quote' && (
            <input
              value={item.author ?? ''}
              placeholder="Who said it (optional)"
              aria-label="Author"
              onChange={(e) => update(item.id, { author: e.target.value }, false)}
            />
          )}
          {item.k === 'count' && (
            <input
              type="date"
              value={item.date ?? ''}
              aria-label="Countdown date"
              onChange={(e) => update(item.id, { date: e.target.value })}
            />
          )}

          {(item.k === 'text' || item.k === 'quote') && (
            <div className="vb-inspect-row">
              <select
                value={item.font}
                aria-label="Font"
                onChange={(e) => update(item.id, { font: e.target.value as FontId })}
              >
                {(Object.keys(FONTS) as FontId[]).map((f) => (
                  <option key={f} value={f}>
                    {FONTS[f].label}
                  </option>
                ))}
              </select>
              <select
                value={item.fx ?? 'none'}
                aria-label="Text effect"
                onChange={(e) => update(item.id, { fx: e.target.value as TextFx })}
              >
                {(['none', 'shadow', 'outline', 'highlight', 'neon'] as TextFx[]).map((f) => (
                  <option key={f} value={f}>
                    {f === 'none' ? 'No effect' : f[0].toUpperCase() + f.slice(1)}
                  </option>
                ))}
              </select>
              <label className="vb-range">
                Size
                <input
                  type="range"
                  min={16}
                  max={200}
                  value={item.size ?? 48}
                  onChange={(e) => update(item.id, { size: Number(e.target.value) }, false)}
                />
              </label>
              <div className="segmented" role="group" aria-label="Align">
                {(['left', 'center', 'right'] as const).map((a) => (
                  <button
                    key={a}
                    type="button"
                    aria-pressed={item.align === a}
                    onClick={() => update(item.id, { align: a })}
                  >
                    {a[0].toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
          )}

          {item.k === 'photo' && (
            <div className="vb-inspect-row">
              <select
                value={item.mask ?? 'rounded'}
                aria-label="Photo shape"
                onChange={(e) => update(item.id, { mask: e.target.value as MaskId })}
              >
                {(
                  ['none', 'rounded', 'circle', 'heart', 'star', 'arch', 'polaroid'] as MaskId[]
                ).map((m) => (
                  <option key={m} value={m}>
                    {m === 'none' ? 'Square' : m[0].toUpperCase() + m.slice(1)}
                  </option>
                ))}
              </select>
              <select
                value={item.filter ?? 'none'}
                aria-label="Photo filter"
                onChange={(e) => update(item.id, { filter: e.target.value as FilterId })}
              >
                {(Object.keys(FILTERS) as FilterId[]).map((f) => (
                  <option key={f} value={f}>
                    {
                      {
                        none: 'No filter',
                        bw: 'Black and white',
                        warm: 'Warm',
                        fade: 'Faded',
                        vivid: 'Vivid',
                      }[f]
                    }
                  </option>
                ))}
              </select>
            </div>
          )}

          {item.k === 'shape' && (
            <div className="vb-inspect-row">
              <select
                value={item.shape}
                aria-label="Shape"
                onChange={(e) => update(item.id, { shape: e.target.value as ShapeId })}
              >
                {(Object.keys(SHAPES) as ShapeId[]).map((s) => (
                  <option key={s} value={s}>
                    {s[0].toUpperCase() + s.slice(1)}
                  </option>
                ))}
              </select>
            </div>
          )}

          {['text', 'quote', 'shape', 'tape', 'count'].includes(item.k) && (
            <div className="vb-swatches" role="group" aria-label="Colour">
              {COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-label={`Colour ${c}`}
                  aria-pressed={item.color === c}
                  style={{ background: c }}
                  onClick={() => update(item.id, { color: c })}
                />
              ))}
              {(item.k === 'quote' || item.k === 'count' || item.k === 'text') && (
                <>
                  <span className="vb-swatch-label">Card</span>
                  {['transparent', '#FFFDF8', '#1F1B16', '#D9F05A', '#F6E4E1', '#E3ECF6'].map(
                    (c) => (
                      <button
                        key={c}
                        type="button"
                        aria-label={`Card ${c}`}
                        aria-pressed={(item.bg ?? 'transparent') === c}
                        className={c === 'transparent' ? 'is-clear' : ''}
                        style={{ background: c }}
                        onClick={() => update(item.id, { bg: c })}
                      />
                    ),
                  )}
                </>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="vb-pages">
          <input
            value={p.name}
            aria-label="Page name"
            onChange={(e) => updatePage(p.id, { name: e.target.value })}
          />
          {pages.length > 1 && (
            <button
              type="button"
              className="btn ghost danger-text"
              onClick={() => removePage(p.id)}
            >
              <Trash2 size={16} /> Delete this page
            </button>
          )}
          <p className="settings-note">
            Tip: tap something to move, resize (corner), rotate (top dot), restyle or delete it.
            Arrow keys nudge it; Ctrl+Z undoes.
          </p>
        </div>
      )}
    </div>
  );
}
