import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { z } from 'zod';
import { idbStorage } from '@/lib/storage/idbStorage';

export const AREAS = [
  { name: 'Health', color: '#2FBF71' },
  { name: 'Career', color: '#4C7DFF' },
  { name: 'Money', color: '#F29A0C' },
  { name: 'Learning', color: '#8B5CF6' },
  { name: 'Family', color: '#F2367A' },
  { name: 'Personal', color: '#FF8A1F' },
] as const;

export type Area = (typeof AREAS)[number]['name'];

export interface Milestone {
  id: string;
  title: string;
  done: boolean;
}

export interface Goal {
  id: string;
  title: string;
  why: string;
  area: Area;
  /** Target date, YYYY-MM-DD. */
  due: string | null;
  status: 'active' | 'done';
  milestones: Milestone[];
  created: number;
}

interface GoalsState {
  goals: Goal[];
  saveGoal: (goal: Omit<Goal, 'id' | 'created'> & { id?: string }) => void;
  toggleMilestone: (goalId: string, milestoneId: string) => void;
  removeGoal: (id: string) => void;
  addMany: (goals: Goal[]) => void;
}

export const useGoalsStore = create<GoalsState>()(
  persist(
    (set) => ({
      goals: [],
      saveGoal: ({ id, ...fields }) =>
        set((s) =>
          id
            ? { goals: s.goals.map((g) => (g.id === id ? { ...g, ...fields } : g)) }
            : { goals: [...s.goals, { ...fields, id: crypto.randomUUID(), created: Date.now() }] },
        ),
      toggleMilestone: (goalId, milestoneId) =>
        set((s) => ({
          goals: s.goals.map((g) =>
            g.id === goalId
              ? {
                  ...g,
                  milestones: g.milestones.map((m) =>
                    m.id === milestoneId ? { ...m, done: !m.done } : m,
                  ),
                }
              : g,
          ),
        })),
      removeGoal: (id) => set((s) => ({ goals: s.goals.filter((g) => g.id !== id) })),
      addMany: (goals) => set((s) => ({ goals: [...s.goals, ...goals] })),
    }),
    {
      name: 'daybook.goals',
      version: 1,
      storage: createJSONStorage(() => idbStorage),
      partialize: ({ goals }) => ({ goals }),
    },
  ),
);

export const progressOf = (g: Goal) =>
  g.status === 'done'
    ? 1
    : g.milestones.length
      ? g.milestones.filter((m) => m.done).length / g.milestones.length
      : 0;

export const nextStep = (g: Goal) => g.milestones.find((m) => !m.done) ?? null;

export const areaColor = (area: string) =>
  AREAS.find((a) => a.name === area)?.color ?? AREAS[5].color;

/**
 * Keeps existing steps (and whether they're done) when the list of lines is edited.
 * New lines become new steps.
 */
export function stepsFromLines(lines: string[], existing: Milestone[]): Milestone[] {
  return lines
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 40)
    .map(
      (title) =>
        existing.find((m) => m.title === title) ?? { id: crypto.randomUUID(), title, done: false },
    );
}

const legacyGoal = z
  .object({
    id: z.string(),
    title: z.string(),
    why: z.string().optional(),
    area: z.string().optional(),
    due: z.string().nullable().optional(),
    status: z.string().optional(),
    created: z.number().optional(),
    milestones: z
      .array(z.object({ id: z.string(), title: z.string(), done: z.boolean().optional() }).loose())
      .optional(),
  })
  .loose();

export function migrateLegacyGoals(raw: unknown): Goal[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((item) => {
    const p = legacyGoal.safeParse(item);
    if (!p.success) return [];
    const g = p.data;
    return [
      {
        id: g.id,
        title: g.title,
        why: g.why ?? '',
        area: (AREAS.some((a) => a.name === g.area) ? g.area : 'Personal') as Area,
        due: g.due ?? null,
        status: g.status === 'done' ? 'done' : 'active',
        milestones: (g.milestones ?? []).map((m) => ({
          id: m.id,
          title: m.title,
          done: m.done ?? false,
        })),
        created: g.created ?? Date.now(),
      },
    ];
  });
}
