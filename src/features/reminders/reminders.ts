import { createCollection } from '@/lib/storage/createCollection';

/*
 * Reminders: a message at a time of day, on chosen days, once on a date, or every few
 * hours between two times (drink water, stretch). Checked each minute while Daycraft is open.
 */

export type RepeatKind = 'daily' | 'weekdays' | 'days' | 'once' | 'interval';

export interface Reminder {
  id: string;
  text: string;
  kind: RepeatKind;
  /** "HH:MM" for daily, weekdays, days and once; the start time for interval. */
  time: string;
  /** For 'days': 0 = Sunday … 6 = Saturday. */
  days: number[];
  /** For 'once': YYYY-MM-DD. */
  date: string;
  /** For 'interval': repeat every this many hours until `until`. */
  everyHours: number;
  until: string;
  on: boolean;
  /** The last slot that fired, "YYYY-MM-DD HH:MM", so nothing fires twice. */
  lastFired: string;
  created: number;
}

export const useReminders = createCollection<Reminder>('reminders');

const pad = (n: number) => String(n).padStart(2, '0');
export const ymdOf = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const hmOf = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
const mins = (hm: string) => Number(hm.slice(0, 2)) * 60 + Number(hm.slice(3, 5));
const hm = (m: number) => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;

/** The times of day a reminder fires on a given date, or none. */
export function timesOn(r: Reminder, d: Date): string[] {
  const dow = d.getDay();
  switch (r.kind) {
    case 'daily':
      return [r.time];
    case 'weekdays':
      return dow >= 1 && dow <= 5 ? [r.time] : [];
    case 'days':
      return r.days.includes(dow) ? [r.time] : [];
    case 'once':
      return r.date === ymdOf(d) ? [r.time] : [];
    case 'interval': {
      const out: string[] = [];
      const step = Math.max(15, Math.round(r.everyHours * 60));
      for (let m = mins(r.time); m <= mins(r.until || '23:59'); m += step) out.push(hm(m));
      return out;
    }
  }
}

/**
 * Reminders due now: a slot in the last `windowMin` minutes that hasn't fired yet.
 * The window catches slots missed while the phone slept for a moment.
 */
export function dueNow(list: Reminder[], now: Date, windowMin = 5) {
  const today = ymdOf(now);
  const nowM = now.getHours() * 60 + now.getMinutes();
  const out: { r: Reminder; slot: string }[] = [];
  for (const r of list) {
    if (!r.on) continue;
    const slots = timesOn(r, now).filter((t) => {
      const m = mins(t);
      return m <= nowM && nowM - m < windowMin;
    });
    const last = slots[slots.length - 1];
    if (!last) continue;
    const slot = `${today} ${last}`;
    if (r.lastFired >= slot) continue;
    out.push({ r, slot });
  }
  return out;
}

/** The next time a reminder will fire, within the coming week, for showing in the list. */
export function nextTime(r: Reminder, now: Date): Date | null {
  if (!r.on) return null;
  for (let i = 0; i < 8; i++) {
    const d = new Date(now);
    d.setDate(d.getDate() + i);
    for (const t of timesOn(r, d)) {
      const at = new Date(d);
      at.setHours(Number(t.slice(0, 2)), Number(t.slice(3, 5)), 0, 0);
      if (at > now) return at;
    }
  }
  return null;
}

export const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const PRESETS: Omit<Reminder, 'id' | 'created' | 'lastFired' | 'date'>[] = [
  {
    text: 'Read my manifesto 📜',
    kind: 'daily',
    time: '07:30',
    until: '',
    everyHours: 0,
    days: [],
    on: true,
  },
  {
    text: 'Drink a glass of water 💧',
    kind: 'interval',
    time: '09:00',
    until: '21:00',
    everyHours: 2,
    days: [],
    on: true,
  },
  {
    text: 'Plan your day',
    kind: 'daily',
    time: '08:00',
    until: '',
    everyHours: 0,
    days: [],
    on: true,
  },
  {
    text: 'Evening shutdown: what went well?',
    kind: 'daily',
    time: '21:30',
    until: '',
    everyHours: 0,
    days: [],
    on: true,
  },
  {
    text: 'Stand up and stretch',
    kind: 'interval',
    time: '10:00',
    until: '18:00',
    everyHours: 1,
    days: [],
    on: true,
  },
  {
    text: 'Weekly review',
    kind: 'days',
    time: '18:00',
    until: '',
    everyHours: 0,
    days: [0],
    on: true,
  },
];
