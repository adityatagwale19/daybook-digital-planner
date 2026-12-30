import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { today } from '@/lib/date';
import { idbStorage } from '@/lib/storage/idbStorage';
import { KINDS, type KindId } from './content';

export interface Urge {
  at: number;
  level: number;
  trigger: string;
  passed: boolean;
}

export interface Quit {
  id: string;
  kind: KindId;
  /** Only for "other". */
  name: string;
  /** When the current streak started (epoch ms). */
  start: number;
  /** Money spent on it a day, in rupees. */
  costPerDay: number;
  /** Minutes spent on it a day. */
  minsPerDay: number;
  /** Longest streak so far, in ms. */
  best: number;
  /** Free time from earlier streaks, in ms. A slip never erases this. */
  freeBefore: number;
  why: string[];
  ifThen: { if: string; then: string }[];
  steps: string[];
  support: { name: string; phone: string };
  slips: { at: number; trigger: string; note: string }[];
  urges: Urge[];
  /** Days the morning pledge was taken. */
  pledges: string[];
  created: number;
}

interface BreakFreeState {
  quits: Quit[];
  /** Show the streak on the Today page. Off by default, for privacy. */
  showOnToday: boolean;
  /** Show "Goal A" instead of the habit's name. */
  plainLabels: boolean;
  add: (
    kind: KindId,
    opts?: Partial<Pick<Quit, 'name' | 'start' | 'costPerDay' | 'minsPerDay' | 'why'>>,
  ) => Quit;
  update: (id: string, change: Partial<Quit>) => void;
  remove: (id: string) => void;
  /** Ends the current streak kindly: best and total free time are kept. */
  slip: (id: string, trigger: string, note: string) => void;
  logUrge: (id: string, urge: Omit<Urge, 'at'>) => void;
  pledge: (id: string) => void;
  setPrefs: (change: Partial<Pick<BreakFreeState, 'showOnToday' | 'plainLabels'>>) => void;
  importAll: (quits: Quit[]) => void;
}

export const useBreakFree = create<BreakFreeState>()(
  persist(
    (set, get) => ({
      quits: [],
      showOnToday: false,
      plainLabels: false,

      add: (kind, opts = {}) => {
        const q: Quit = {
          id: crypto.randomUUID(),
          kind,
          name: opts.name ?? '',
          start: Math.min(opts.start ?? Date.now(), Date.now()),
          costPerDay: opts.costPerDay ?? 0,
          minsPerDay: opts.minsPerDay ?? 0,
          best: 0,
          freeBefore: 0,
          why: opts.why ?? [],
          ifThen: [],
          steps: ['date', ...(opts.why?.length ? ['why'] : [])],
          support: { name: '', phone: '' },
          slips: [],
          urges: [],
          pledges: [],
          created: Date.now(),
        };
        set((s) => ({ quits: [...s.quits, q] }));
        return q;
      },

      update: (id, change) =>
        set((s) => ({ quits: s.quits.map((q) => (q.id === id ? { ...q, ...change } : q)) })),
      remove: (id) => set((s) => ({ quits: s.quits.filter((q) => q.id !== id) })),

      slip: (id, trigger, note) => {
        const q = get().quits.find((x) => x.id === id);
        if (!q) return;
        const now = Date.now();
        const streak = now - q.start;
        get().update(id, {
          best: Math.max(q.best, streak),
          freeBefore: q.freeBefore + streak,
          start: now,
          slips: [...q.slips, { at: now, trigger, note }],
        });
      },

      logUrge: (id, urge) => {
        const q = get().quits.find((x) => x.id === id);
        if (q) get().update(id, { urges: [...q.urges, { ...urge, at: Date.now() }].slice(-500) });
      },

      pledge: (id) => {
        const q = get().quits.find((x) => x.id === id);
        if (q && !q.pledges.includes(today()))
          get().update(id, { pledges: [...q.pledges, today()] });
      },

      setPrefs: (change) => set(change),
      importAll: (quits) =>
        set((s) => ({
          quits: [...s.quits, ...quits.filter((q) => !s.quits.some((x) => x.id === q.id))],
        })),
    }),
    {
      name: 'daybook.breakfree',
      version: 1,
      storage: createJSONStorage(() => idbStorage),
      partialize: ({ quits, showOnToday, plainLabels }) => ({ quits, showOnToday, plainLabels }),
    },
  ),
);

const DAY = 86_400_000;

export const streakMs = (q: Quit, now = Date.now()) => Math.max(0, now - q.start);
export const bestMs = (q: Quit, now = Date.now()) => Math.max(q.best, streakMs(q, now));
export const totalFreeDays = (q: Quit, now = Date.now()) =>
  Math.floor((q.freeBefore + streakMs(q, now)) / DAY);
export const moneySaved = (q: Quit, now = Date.now()) =>
  Math.round(((q.freeBefore + streakMs(q, now)) / DAY) * q.costPerDay);
export const hoursSaved = (q: Quit, now = Date.now()) =>
  Math.round((((q.freeBefore + streakMs(q, now)) / DAY) * q.minsPerDay) / 60);

export function labelOf(q: Quit, index: number, plain: boolean): string {
  if (plain) return `Goal ${String.fromCharCode(65 + (index % 26))}`;
  return q.kind === 'other' && q.name ? q.name : KINDS[q.kind].label;
}

/** "3d 4h 12m" or "45m 10s" */
export function formatDuration(ms: number): string {
  const s = Math.floor(ms / 1000);
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  if (d > 0) return `${d}d ${h}h ${m}m`;
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m ${s % 60}s`;
}

/** Most common triggers from urges and slips, biggest first. */
export function topTriggers(q: Quit, limit = 5): [string, number][] {
  const counts = new Map<string, number>();
  for (const t of [...q.urges.map((u) => u.trigger), ...q.slips.map((s) => s.trigger)]) {
    if (t) counts.set(t, (counts.get(t) ?? 0) + 1);
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, limit);
}

export function migrateLegacyQuit(raw: unknown): Quit[] {
  const items = raw && typeof raw === 'object' ? (raw as { items?: unknown }).items : null;
  if (!Array.isArray(items)) return [];
  return items.flatMap((item) => {
    const x = item as Record<string, unknown>;
    if (typeof x.id !== 'string' || typeof x.kind !== 'string' || !(x.kind in KINDS)) return [];
    const time = (v: unknown) =>
      typeof v === 'string' ? Date.parse(v) || Date.now() : typeof v === 'number' ? v : Date.now();
    const arr = <T>(v: unknown) => (Array.isArray(v) ? (v as T[]) : []);
    const steps =
      x.steps && typeof x.steps === 'object'
        ? Object.keys(x.steps).filter((k) => (x.steps as Record<string, unknown>)[k])
        : [];
    const contact = (x.contact ?? {}) as { name?: string; phone?: string };
    return [
      {
        id: x.id,
        kind: x.kind as KindId,
        name: typeof x.name === 'string' ? x.name : '',
        start: time(x.start),
        costPerDay: Number(x.cost) || 0,
        minsPerDay: Number(x.mins) || 0,
        best: Number(x.best) || 0,
        freeBefore: Number(x.freeTotal) || 0,
        why: arr<string>(x.why).filter((w) => typeof w === 'string'),
        ifThen: arr<{ if: string; then: string }>(x.ifthen),
        steps,
        support: { name: contact.name ?? '', phone: contact.phone ?? '' },
        slips: arr<{ at?: unknown; trigger?: string; note?: string }>(x.slips).map((s) => ({
          at: time(s.at),
          trigger: s.trigger ?? '',
          note: s.note ?? '',
        })),
        urges: arr<{ at?: unknown; level?: number; trigger?: string; passed?: boolean }>(
          x.urges,
        ).map((u) => ({
          at: time(u.at),
          level: u.level ?? 0,
          trigger: u.trigger ?? '',
          passed: u.passed ?? true,
        })),
        pledges: x.pledge && typeof x.pledge === 'object' ? Object.keys(x.pledge) : [],
        created: time(x.created),
      },
    ];
  });
}
