import { dayOfWeek, parseYmd } from '@/lib/date';
import type { CalendarEvent } from './types';

/** Does this event happen on this day? Handles repeats, end dates and skipped days. */
export function occursOn(ev: CalendarEvent, day: string): boolean {
  if (ev.date === day) return true;
  const r = ev.repeat;
  if (!r || day < ev.date || (r.until && day > r.until) || r.skip.includes(day)) return false;

  switch (r.freq) {
    case 'daily':
      return true;
    case 'weekly':
      return (r.days.length ? r.days : [dayOfWeek(ev.date)]).includes(dayOfWeek(day));
    case 'monthly':
      return parseYmd(day).getDate() === parseYmd(ev.date).getDate();
  }
}

const startOf = (ev: CalendarEvent) => ev.time ?? '';

/** Events on a day, all-day ones first, then by start time. */
export function eventsOn(events: CalendarEvent[], day: string): CalendarEvent[] {
  return events
    .filter((ev) => occursOn(ev, day))
    .sort((a, b) => startOf(a).localeCompare(startOf(b)));
}

export const toMinutes = (hm: string) => {
  const [h, m] = hm.split(':').map(Number);
  return h * 60 + m;
};

export const fromMinutes = (mins: number) =>
  `${String(Math.floor(mins / 60) % 24).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`;

export interface Block {
  id: string;
  kind: 'event' | 'task';
  title: string;
  start: number;
  duration: number;
  color: string;
  done?: boolean;
  /** Column when blocks overlap. */
  lane: number;
  lanes: number;
}

/**
 * Lays out timed items for the day view. Overlapping items share the
 * width side by side, like Google Calendar.
 */
export function layoutBlocks(items: Omit<Block, 'lane' | 'lanes'>[]): Block[] {
  const sorted = [...items].sort((a, b) => a.start - b.start || b.duration - a.duration);
  const result: Block[] = [];
  let group: Block[] = [];
  let groupEnd = -1;
  let laneEnds: number[] = [];

  const closeGroup = () => {
    const lanes = laneEnds.length;
    group.forEach((b) => (b.lanes = lanes));
    result.push(...group);
    group = [];
    laneEnds = [];
  };

  for (const item of sorted) {
    if (item.start >= groupEnd && group.length) closeGroup();
    let lane = laneEnds.findIndex((end) => end <= item.start);
    if (lane === -1) {
      lane = laneEnds.length;
      laneEnds.push(0);
    }
    const end = item.start + Math.max(item.duration, 15);
    laneEnds[lane] = end;
    groupEnd = Math.max(groupEnd, end);
    group.push({ ...item, lane, lanes: 1 });
  }
  if (group.length) closeGroup();
  return result;
}
