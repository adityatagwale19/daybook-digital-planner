import { z } from 'zod';
import type { FocusSession } from './focusStore';

const legacyFocus = z
  .object({
    work: z.number().optional(),
    brk: z.number().optional(),
    sessions: z
      .array(
        z
          .object({ d: z.string(), t: z.number(), mins: z.number(), task: z.string().optional() })
          .loose(),
      )
      .optional(),
  })
  .loose();

export function migrateLegacyFocus(raw: unknown): {
  sessions: FocusSession[];
  workMins?: number;
  breakMins?: number;
} {
  const parsed = legacyFocus.safeParse(raw);
  if (!parsed.success) return { sessions: [] };
  return {
    workMins: parsed.data.work,
    breakMins: parsed.data.brk,
    sessions: (parsed.data.sessions ?? []).map((s) => ({
      id: crypto.randomUUID(),
      day: s.d,
      startedAt: s.t,
      minutes: s.mins,
      taskTitle: s.task ?? '',
    })),
  };
}
