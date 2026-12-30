import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { addDays, today, weekStart } from '@/lib/date';
import { idbStorage } from '@/lib/storage/idbStorage';

export interface Workout {
  id: string;
  date: string;
  type: string;
  minutes: number;
  note: string;
}

export const WORKOUT_TYPES = [
  'Walk',
  'Run',
  'Gym',
  'Yoga',
  'Cycling',
  'Swim',
  'Sport',
  'Home workout',
  'Stretching',
];

interface FitnessState {
  /** Plan for each weekday, 0 = Sunday. Empty string = rest day. */
  plan: string[];
  workouts: Workout[];
  weights: { date: string; kg: number }[];
  /** Minutes of exercise a week to aim for. */
  weeklyGoal: number;
  setPlan: (dow: number, text: string) => void;
  logWorkout: (w: Omit<Workout, 'id'>) => void;
  removeWorkout: (id: string) => void;
  logWeight: (kg: number, date?: string) => void;
  setWeeklyGoal: (mins: number) => void;
}

export const useFitness = create<FitnessState>()(
  persist(
    (set) => ({
      plan: ['', 'Gym: push', 'Walk 30 min', 'Gym: pull', 'Yoga', 'Gym: legs', 'Long walk'],
      workouts: [],
      weights: [],
      // WHO recommends at least 150 minutes of moderate activity a week for adults.
      weeklyGoal: 150,
      setPlan: (dow, text) => set((s) => ({ plan: s.plan.map((p, i) => (i === dow ? text : p)) })),
      logWorkout: (w) =>
        set((s) => ({ workouts: [...s.workouts, { ...w, id: crypto.randomUUID() }] })),
      removeWorkout: (id) => set((s) => ({ workouts: s.workouts.filter((w) => w.id !== id) })),
      logWeight: (kg, date = today()) =>
        set((s) => ({
          weights: [...s.weights.filter((w) => w.date !== date), { date, kg }].sort((a, b) =>
            a.date.localeCompare(b.date),
          ),
        })),
      setWeeklyGoal: (weeklyGoal) => set({ weeklyGoal }),
    }),
    {
      name: 'daybook.fitness',
      version: 1,
      storage: createJSONStorage(() => idbStorage),
      partialize: ({ plan, workouts, weights, weeklyGoal }) => ({
        plan,
        workouts,
        weights,
        weeklyGoal,
      }),
    },
  ),
);

/** Minutes this week (Monday to Sunday). */
export function weekMinutes(workouts: Workout[], day = today()): number {
  const start = weekStart(day);
  const end = addDays(start, 6);
  return workouts
    .filter((w) => w.date >= start && w.date <= end)
    .reduce((s, w) => s + w.minutes, 0);
}

/** Days in a row with at least one workout, counting back from today (today can still be empty). */
export function activeStreak(workouts: Workout[], day = today()): number {
  const days = new Set(workouts.map((w) => w.date));
  let d = days.has(day) ? day : addDays(day, -1);
  let n = 0;
  while (days.has(d) && n < 3000) {
    n++;
    d = addDays(d, -1);
  }
  return n;
}
