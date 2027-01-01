import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { idbStorage } from '@/lib/storage/idbStorage';

/*
 * The vision board canvas: free pages you decorate with photos, words, quotes, stickers,
 * shapes, tape and countdowns. Positions are in board units (see SIZES) and scale to fit.
 * Undo and redo keep up to 60 steps while the app is open (not saved).
 */

export type ItemKind = 'photo' | 'text' | 'quote' | 'sticker' | 'shape' | 'tape' | 'count';

export interface BoardItem {
  id: string;
  k: ItemKind;
  x: number;
  y: number;
  w: number;
  h: number;
  /** Rotation in degrees */
  r: number;
  z: number;
  /** Opacity 0.1–1 */
  op: number;
  lock?: boolean;
  /** photo */
  imageId?: string;
  mask?: MaskId;
  filter?: FilterId;
  /** text, quote, sticker emoji, countdown title */
  text?: string;
  author?: string;
  font?: FontId;
  size?: number;
  color?: string;
  bg?: string;
  align?: 'left' | 'center' | 'right';
  fx?: TextFx;
  /** shape */
  shape?: ShapeId;
  /** countdown */
  date?: string;
}

export type Orientation = 'phone' | 'landscape' | 'square';
export const SIZES: Record<Orientation, { w: number; h: number; label: string }> = {
  phone: { w: 900, h: 1600, label: 'Phone wallpaper' },
  landscape: { w: 1600, h: 900, label: 'Laptop wallpaper' },
  square: { w: 1080, h: 1080, label: 'Square post' },
};

export interface BoardPage {
  id: string;
  name: string;
  bg: BackgroundId;
  orient: Orientation;
  items: BoardItem[];
}

export const BACKGROUNDS = {
  paper: { label: 'Paper', css: '#FBF7EE' },
  cork: {
    label: 'Cork',
    css: 'radial-gradient(#b98b5e 1px, transparent 1.5px) 0 0/14px 14px, #c9a37a',
  },
  grid: {
    label: 'Grid',
    css: 'linear-gradient(#e6e0d3 1px, transparent 1px) 0 0/40px 40px, linear-gradient(90deg, #e6e0d3 1px, transparent 1px) 0 0/40px 40px, #fffdf8',
  },
  dots: {
    label: 'Dots',
    css: 'radial-gradient(#cfc6b4 1.5px, transparent 2px) 0 0/28px 28px, #fbf7ee',
  },
  blush: { label: 'Blush', css: '#F6E4E1' },
  sage: { label: 'Sage', css: '#E3EBE2' },
  sky: { label: 'Sky', css: '#E3ECF6' },
  sunset: { label: 'Sunset', css: 'linear-gradient(160deg, #FBD3B0, #F29C8F 55%, #B5779E)' },
  ocean: { label: 'Ocean', css: 'linear-gradient(160deg, #CDEBEA, #7FB8C9 55%, #3D6F96)' },
  dawn: { label: 'Dawn', css: 'linear-gradient(160deg, #FDF1E1, #F6D7E0 55%, #CFD6F1)' },
  night: { label: 'Night', css: 'radial-gradient(circle at 70% 20%, #2a2f48, #12141f 70%)' },
  cinema: {
    label: 'Lime glow',
    css: 'radial-gradient(120% 70% at 50% 100%, #c9e54c88, transparent 60%), #0c0e09',
  },
} as const;
export type BackgroundId = keyof typeof BACKGROUNDS;

export const FONTS = {
  serif: { label: 'Serif', css: "'Fraunces Variable', Georgia, serif" },
  sans: { label: 'Clean', css: "'Instrument Sans Variable', system-ui, sans-serif" },
  hand: { label: 'Hand', css: "'Caveat Variable', cursive" },
  poster: { label: 'Poster', css: "'Anton', Impact, sans-serif" },
} as const;
export type FontId = keyof typeof FONTS;

export type TextFx = 'none' | 'shadow' | 'outline' | 'highlight' | 'neon';
export type MaskId = 'none' | 'rounded' | 'circle' | 'heart' | 'arch' | 'polaroid' | 'star';
export type FilterId = 'none' | 'bw' | 'warm' | 'fade' | 'vivid';
export type ShapeId = 'circle' | 'heart' | 'star' | 'blob' | 'arch' | 'burst' | 'line';

interface BoardState {
  pages: BoardPage[];
  cur: string;
  setCur: (id: string) => void;
  addPage: (orient: Orientation) => void;
  updatePage: (id: string, change: Partial<Omit<BoardPage, 'id' | 'items'>>) => void;
  removePage: (id: string) => void;
  /** Replace the current page's items (every edit goes through here, so undo works). */
  setItems: (items: BoardItem[], record?: boolean, before?: BoardItem[]) => void;
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
}

const page = (name: string, orient: Orientation): BoardPage => ({
  id: crypto.randomUUID(),
  name,
  bg: 'paper',
  orient,
  items: [],
});

// History per page, kept in memory only
const past = new Map<string, BoardItem[][]>();
const future = new Map<string, BoardItem[][]>();

export const useBoard = create<BoardState>()(
  persist(
    (set, get) => {
      const first = page('My board', 'phone');
      const cur = () => get().pages.find((p) => p.id === get().cur) ?? get().pages[0];
      const replace = (items: BoardItem[]) =>
        set((s) => ({ pages: s.pages.map((p) => (p.id === cur().id ? { ...p, items } : p)) }));
      return {
        pages: [first],
        cur: first.id,
        setCur: (id) => set({ cur: id }),
        addPage: (orient) => {
          const p = page(`Board ${get().pages.length + 1}`, orient);
          set((s) => ({ pages: [...s.pages, p], cur: p.id }));
        },
        updatePage: (id, change) =>
          set((s) => ({ pages: s.pages.map((p) => (p.id === id ? { ...p, ...change } : p)) })),
        removePage: (id) =>
          set((s) => {
            const pages = s.pages.filter((p) => p.id !== id);
            if (!pages.length) pages.push(page('My board', 'phone'));
            return { pages, cur: pages[0].id };
          }),
        setItems: (items, record = true, before) => {
          const p = cur();
          if (record) {
            const h = past.get(p.id) ?? [];
            past.set(p.id, [...h.slice(-59), before ?? p.items]);
            future.set(p.id, []);
          }
          replace(items);
        },
        undo: () => {
          const p = cur();
          const h = past.get(p.id) ?? [];
          if (!h.length) return;
          future.set(p.id, [...(future.get(p.id) ?? []), p.items]);
          past.set(p.id, h.slice(0, -1));
          replace(h[h.length - 1]);
        },
        redo: () => {
          const p = cur();
          const f = future.get(p.id) ?? [];
          if (!f.length) return;
          past.set(p.id, [...(past.get(p.id) ?? []), p.items]);
          future.set(p.id, f.slice(0, -1));
          replace(f[f.length - 1]);
        },
        canUndo: () => (past.get(cur().id) ?? []).length > 0,
        canRedo: () => (future.get(cur().id) ?? []).length > 0,
      };
    },
    {
      name: 'daybook.board',
      version: 1,
      storage: createJSONStorage(() => idbStorage),
      partialize: ({ pages, cur }) => ({ pages, cur }),
    },
  ),
);

/** A new item of a kind, centred on the page, on top of everything. */
export function makeItem(kind: ItemKind, p: BoardPage, extra: Partial<BoardItem> = {}): BoardItem {
  const { w: W, h: H } = SIZES[p.orient];
  const base: Record<ItemKind, Partial<BoardItem>> = {
    photo: { w: W * 0.42, h: W * 0.42 * 1.2, mask: 'rounded', filter: 'none' },
    text: {
      w: W * 0.6,
      h: 120,
      text: 'Dream big',
      font: 'serif',
      size: 64,
      color: '#1F1B16',
      align: 'center',
      fx: 'none',
    },
    quote: {
      w: W * 0.7,
      h: 220,
      text: 'The best time to start was yesterday. The next best time is now.',
      author: '',
      font: 'serif',
      size: 38,
      color: '#1F1B16',
      bg: '#FFFDF8',
      align: 'center',
    },
    sticker: { w: 160, h: 160, text: '✨' },
    shape: { w: 220, h: 220, shape: 'circle', color: '#D9F05A' },
    tape: { w: 220, h: 56, color: '#F6D7A7', r: -8 },
    count: { w: 360, h: 200, text: 'Goa trip', date: '', color: '#1F1B16', bg: '#D9F05A' },
  };
  const merged = { ...base[kind], ...extra };
  const w = merged.w ?? 200;
  const h = merged.h ?? 200;
  return {
    id: crypto.randomUUID(),
    k: kind,
    x: (W - w) / 2,
    y: (H - h) / 2,
    r: 0,
    z: Math.max(0, ...p.items.map((i) => i.z)) + 1,
    op: 1,
    ...merged,
    w,
    h,
  };
}
