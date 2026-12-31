import { create } from 'zustand';
import type { StickerName } from '@/components/Sticker';
import { today } from '@/lib/date';
import { useHabitsStore } from '@/features/habits/habitsStore';
import { isDone, isPlanned } from '@/features/habits/streaks';
import { useTasksStore } from '@/features/tasks/tasksStore';
import { burst, burstFrom } from './confetti';

export interface Cheer {
  id: number;
  text: string;
  sticker: StickerName;
}

interface CheersState {
  cheers: Cheer[];
  push: (text: string, sticker: StickerName) => void;
  dismiss: (id: number) => void;
}

let next = 1;

/** Short, friendly messages that pop up when something gets done. */
export const useCheers = create<CheersState>()((set) => ({
  cheers: [],
  push: (text, sticker) => {
    const id = next++;
    set((s) => ({ cheers: [...s.cheers.slice(-2), { id, text, sticker }] }));
    setTimeout(() => set((s) => ({ cheers: s.cheers.filter((c) => c.id !== id) })), 2600);
  },
  dismiss: (id) => set((s) => ({ cheers: s.cheers.filter((c) => c.id !== id) })),
}));

const TASK_LINES = [
  'Done! One less thing.',
  'Ticked off. Nice!',
  'Look at you go!',
  'That’s progress.',
  'Another one down.',
];
const HABIT_LINES = [
  'Kept it up!',
  'Your garden grew.',
  'Small step, big habit.',
  'That’s how streaks are made.',
];

export const pick = (lines: string[]) => lines[Math.floor(Math.random() * lines.length)];

/** True when every task due today and every habit planned today is done (and there was at least one). */
export function dayComplete(day = today()): boolean {
  const tasks = useTasksStore
    .getState()
    .tasks.filter((t) => t.due === day || (t.top && t.due !== null && t.due <= day));
  const { habits, log } = useHabitsStore.getState();
  const planned = habits.filter((h) => !h.archived && isPlanned(h, day));
  const total = tasks.length + planned.length;
  return total > 0 && tasks.every((t) => t.done) && planned.every((h) => isDone(log, h, day));
}

function maybeDayDone() {
  if (!dayComplete()) return;
  setTimeout(() => {
    burst(window.innerWidth / 2, window.innerHeight / 3, { count: 70, spread: 2.2 });
    useCheers.getState().push('Everything done today. Take a bow!', 'trophy');
  }, 350);
}

/** Call right after a task is ticked done. */
export function celebrateTask(el: Element | null) {
  burstFrom(el);
  useCheers.getState().push(pick(TASK_LINES), 'check');
  maybeDayDone();
}

/** Call right after a habit is ticked done. */
export function celebrateHabit(el: Element | null, name: string, streak: number) {
  burstFrom(el, { count: 18 });
  useCheers
    .getState()
    .push(
      streak > 1 ? `${name}: ${streak} days in a row!` : pick(HABIT_LINES),
      streak > 1 ? 'flame' : 'flower',
    );
  maybeDayDone();
}
