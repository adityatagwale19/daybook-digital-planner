import { z } from 'zod';
import { EVENT_COLORS, type CalendarEvent, type EventRepeat } from './types';

const legacyEventSchema = z
  .object({
    id: z.string(),
    title: z.string(),
    d: z.string(),
    time: z.string().nullable().optional(),
    mins: z.number().optional(),
    allDay: z.boolean().optional(),
    place: z.string().optional(),
    notes: z.string().optional(),
    color: z.string().optional(),
    rr: z
      .object({
        freq: z.string(),
        days: z.array(z.number()).optional(),
        until: z.string().nullable().optional(),
        skip: z.array(z.string()).optional(),
      })
      .loose()
      .nullable()
      .optional(),
  })
  .loose();

/** Converts events from the original app, skipping anything broken. */
export function migrateLegacyEvents(raw: unknown): CalendarEvent[] {
  if (!Array.isArray(raw)) return [];

  return raw.flatMap((item) => {
    const parsed = legacyEventSchema.safeParse(item);
    if (!parsed.success) return [];
    const e = parsed.data;
    const freq = e.rr?.freq.toLowerCase();
    const repeat: EventRepeat | null =
      e.rr && (freq === 'daily' || freq === 'weekly' || freq === 'monthly')
        ? { freq, days: e.rr.days ?? [], until: e.rr.until ?? null, skip: e.rr.skip ?? [] }
        : null;

    return [
      {
        id: e.id,
        title: e.title,
        date: e.d,
        time: e.allDay ? null : (e.time ?? null),
        durationMins: e.mins ?? 60,
        place: e.place ?? '',
        notes: e.notes ?? '',
        color: e.color ?? EVENT_COLORS[0],
        repeat,
        created: Date.now(),
      },
    ];
  });
}
