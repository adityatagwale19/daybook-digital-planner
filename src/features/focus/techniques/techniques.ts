import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { idbStorage } from '@/lib/storage/idbStorage';

/** What a technique does when you pick it. */
export type TechniqueAction =
  | { kind: 'timer'; work: number; rest: number; start?: boolean }
  | { kind: 'quick'; minutes: number }
  | { kind: 'frog' }
  | { kind: 'plan'; plan: PlanKind }
  | { kind: 'link'; to: string; label: string };

export interface Technique {
  id: string;
  name: string;
  /** When it helps, in one line. */
  when: string;
  how: string[];
  action: TechniqueAction;
}

export const TECHNIQUES: Technique[] = [
  {
    id: 'two-minute',
    name: 'Two-minute rule',
    when: 'A small task keeps nagging you',
    how: [
      'If it takes less than two minutes, do it now.',
      'Don’t write it down, don’t plan it. Just finish it.',
    ],
    action: { kind: 'quick', minutes: 2 },
  },
  {
    id: 'five-minute',
    name: 'Just five minutes',
    when: 'You keep putting something off',
    how: [
      'Promise yourself only five minutes.',
      'When the timer ends you may stop. Most days you’ll want to keep going.',
    ],
    action: { kind: 'quick', minutes: 5 },
  },
  {
    id: 'pomodoro',
    name: 'Pomodoro',
    when: 'Long work that needs steady energy',
    how: [
      'Work 25 minutes, rest 5.',
      'After four rounds, take a longer break of 20 to 30 minutes.',
    ],
    action: { kind: 'timer', work: 25, rest: 5 },
  },
  {
    id: 'frog',
    name: 'Eat the frog',
    when: 'One hard task is hanging over your day',
    how: [
      'Pick the task you least want to do.',
      'Do it first, before email, messages or anything easy.',
    ],
    action: { kind: 'frog' },
  },
  {
    id: '135',
    name: '1-3-5 rule',
    when: 'Your to-do list is too long for one day',
    how: [
      'Pick 1 big thing, 3 medium things and 5 small things.',
      'That’s the whole day. Everything else waits.',
    ],
    action: { kind: 'plan', plan: '135' },
  },
  {
    id: 'ivy-lee',
    name: 'Ivy Lee method',
    when: 'You start each day without a clear order',
    how: [
      'At the end of the day, write the six most important tasks for tomorrow.',
      'Put them in order. Work on the first until it’s done, then the next.',
    ],
    action: { kind: 'plan', plan: 'ivy' },
  },
  {
    id: '52-17',
    name: '52 / 17',
    when: 'You lose focus after about an hour',
    how: ['Work 52 minutes with full attention.', 'Rest 17 minutes away from the screen.'],
    action: { kind: 'timer', work: 52, rest: 17 },
  },
  {
    id: 'deep',
    name: 'Deep work block',
    when: 'Hard thinking, writing or coding',
    how: ['One 90-minute block on one thing.', 'Phone in another room, notifications off.'],
    action: { kind: 'timer', work: 90, rest: 15 },
  },
  {
    id: 'timebox',
    name: 'Timeboxing',
    when: 'Tasks stretch to fill the whole day',
    how: ['Give each task a fixed slot in your day.', 'When the slot ends, stop and move on.'],
    action: { kind: 'link', to: '/timeline', label: 'Plan my day' },
  },
  {
    id: 'matrix',
    name: 'Urgent or important',
    when: 'Everything feels urgent',
    how: [
      'Sort tasks by urgent and important.',
      'Do important-and-urgent now, schedule important, hand off urgent, drop the rest.',
    ],
    action: { kind: 'link', to: '/tasks', label: 'Sort my to-do' },
  },
  {
    id: 'batch',
    name: 'Batching',
    when: 'Small jobs keep breaking your focus',
    how: ['Collect calls, messages and errands.', 'Do them together in one 30-minute slot.'],
    action: { kind: 'timer', work: 30, rest: 5 },
  },
  {
    id: 'clarity',
    name: 'Get clarity',
    when: 'You feel stuck or confused',
    how: ['Answer a few short questions.', 'You end with one clear next step.'],
    action: { kind: 'link', to: '/clarity', label: 'Start' },
  },
];

export type PlanKind = '135' | 'ivy';

export const PLAN_SLOTS: Record<PlanKind, { label: string; count: number }[]> = {
  '135': [
    { label: 'One big thing', count: 1 },
    { label: 'Three medium things', count: 3 },
    { label: 'Five small things', count: 5 },
  ],
  ivy: [{ label: 'In order, most important first', count: 6 }],
};

export const slotCount = (p: PlanKind) => PLAN_SLOTS[p].reduce((n, s) => n + s.count, 0);

export interface DayPlan {
  items: string[];
  done: boolean[];
}

interface PlansState {
  /** Keyed by `${plan}:${day}`. */
  plans: Record<string, DayPlan>;
  setItem: (plan: PlanKind, day: string, i: number, text: string) => void;
  toggle: (plan: PlanKind, day: string, i: number) => void;
}

const empty = (p: PlanKind): DayPlan => ({
  items: Array(slotCount(p)).fill(''),
  done: Array(slotCount(p)).fill(false),
});

export const usePlans = create<PlansState>()(
  persist(
    (set) => ({
      plans: {},
      setItem: (plan, day, i, text) =>
        set((s) => {
          const key = `${plan}:${day}`;
          const cur = s.plans[key] ?? empty(plan);
          const items = [...cur.items];
          items[i] = text;
          return { plans: { ...s.plans, [key]: { ...cur, items } } };
        }),
      toggle: (plan, day, i) =>
        set((s) => {
          const key = `${plan}:${day}`;
          const cur = s.plans[key] ?? empty(plan);
          const done = [...cur.done];
          done[i] = !done[i];
          return { plans: { ...s.plans, [key]: { ...cur, done } } };
        }),
    }),
    {
      name: 'daybook.dayplans',
      version: 1,
      storage: createJSONStorage(() => idbStorage),
      partialize: ({ plans }) => ({ plans }),
    },
  ),
);

export const planFor = (plans: Record<string, DayPlan>, p: PlanKind, day: string) =>
  plans[`${p}:${day}`] ?? empty(p);
