import { z } from 'zod';
import type { Priority, Repeat, Task } from './types';

/** A task as the original single-file app saved it. */
const legacyTaskSchema = z
  .object({
    id: z.string(),
    title: z.string(),
    done: z.boolean().optional(),
    doneAt: z.number().optional(),
    due: z.string().nullable().optional(),
    time: z.string().nullable().optional(),
    tag: z.string().optional(),
    pri: z.number().optional(),
    est: z.number().nullable().optional(),
    repeat: z
      .object({ type: z.string(), dow: z.number().optional(), dom: z.number().optional() })
      .nullable()
      .optional(),
    notes: z.string().optional(),
    top: z.string().nullable().optional(),
    status: z.string().optional(),
    created: z.number().optional(),
    spawned: z.string().nullable().optional(),
  })
  .loose();

function toRepeat(r: z.infer<typeof legacyTaskSchema>['repeat']): Repeat | null {
  if (!r) return null;
  if (r.type === 'day' || r.type === 'weekdays') return { type: r.type };
  if (r.type === 'week') return { type: 'week', dow: r.dow ?? 1 };
  if (r.type === 'month') return { type: 'month', dom: r.dom ?? 1 };
  return null;
}

/** Converts old tasks, skipping anything that doesn't look like a task. */
export function migrateLegacyTasks(raw: unknown): Task[] {
  if (!Array.isArray(raw)) return [];

  return raw.flatMap((item) => {
    const parsed = legacyTaskSchema.safeParse(item);
    if (!parsed.success || !parsed.data.title.trim()) return [];
    const t = parsed.data;
    return [
      {
        id: t.id,
        title: t.title,
        notes: t.notes ?? '',
        done: t.done ?? false,
        doneAt: t.doneAt ?? 0,
        due: t.due ?? null,
        time: t.time ?? null,
        tag: t.tag ?? '',
        priority: ([0, 1, 2, 3].includes(t.pri ?? 0) ? (t.pri ?? 0) : 0) as Priority,
        estimateMins: t.est ?? null,
        repeat: toRepeat(t.repeat),
        top: t.top ?? null,
        status: t.status === 'doing' ? 'doing' : 'todo',
        created: t.created ?? Date.now(),
        nextId: t.spawned ?? null,
      },
    ];
  });
}
