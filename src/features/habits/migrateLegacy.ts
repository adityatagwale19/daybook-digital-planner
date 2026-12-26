import { z } from 'zod';
import type { Habit, HabitLog } from './types';

/** The old app used icon names; these are the closest emoji. */
const ICONS: Record<string, string> = {
  drop: '💧',
  learning: '📖',
  walk: '🚶',
  selfcare: '🧴',
  moon: '🌙',
  fitness: '💪',
  manifest: '🧘',
  pen: '✍️',
  focus: '🎯',
  leaf: '🌿',
  sun: '☀️',
  budget: '💰',
};

const legacyHabit = z
  .object({
    id: z.string(),
    name: z.string(),
    icon: z.string().optional(),
    days: z.array(z.number()).optional(),
    created: z.string().optional(),
    archived: z.boolean().optional(),
  })
  .loose();

export function migrateLegacyHabits(
  rawHabits: unknown,
  rawLog: unknown,
): { habits: Habit[]; log: HabitLog } {
  const habits: Habit[] = (Array.isArray(rawHabits) ? rawHabits : []).flatMap((item) => {
    const p = legacyHabit.safeParse(item);
    if (!p.success) return [];
    const h = p.data;
    return [
      {
        id: h.id,
        name: h.name,
        icon: ICONS[h.icon ?? ''] ?? '✨',
        days: h.days?.length ? h.days : [0, 1, 2, 3, 4, 5, 6],
        created: h.created && /^\d{4}-\d{2}-\d{2}$/.test(h.created) ? h.created : '2020-01-01',
        archived: h.archived ?? false,
      },
    ];
  });

  const log: HabitLog = {};
  if (rawLog && typeof rawLog === 'object') {
    for (const [day, ids] of Object.entries(rawLog)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(day) && Array.isArray(ids)) {
        const clean = ids.filter((x): x is string => typeof x === 'string');
        if (clean.length) log[day] = clean;
      }
    }
  }
  return { habits, log };
}
