import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { idbStorage } from '@/lib/storage/idbStorage';
import { toYmd } from '@/lib/date';

export type Phase = 'work' | 'break';

/**
 * The running timer stores when it ends, not a countdown,
 * so it stays right when the phone sleeps or the tab is hidden.
 */
export interface FocusRun {
  phase: Phase;
  /** Epoch ms when the phase ends (while running). */
  endsAt: number;
  /** Ms left (while paused). */
  left: number;
  paused: boolean;
  totalMs: number;
  startedAt: number;
  taskId: string | null;
}

export interface FocusSession {
  id: string;
  day: string;
  startedAt: number;
  minutes: number;
  taskTitle: string;
}

interface FocusState {
  workMins: number;
  breakMins: number;
  sound: boolean;
  taskId: string | null;
  run: FocusRun | null;
  sessions: FocusSession[];

  setLengths: (work: number, brk: number) => void;
  setTask: (taskId: string | null) => void;
  setSound: (on: boolean) => void;
  start: () => void;
  pause: () => void;
  reset: () => void;
  /** Ends the current phase now. A finished work phase is logged. */
  finishPhase: (taskTitle: string) => void;
  importSessions: (sessions: FocusSession[]) => void;
}

const MAX_SESSIONS = 3000;

export const remainingMs = (run: FocusRun, now = Date.now()) =>
  run.paused ? run.left : Math.max(0, run.endsAt - now);

export const useFocusStore = create<FocusState>()(
  persist(
    (set, get) => ({
      workMins: 25,
      breakMins: 5,
      sound: true,
      taskId: null,
      run: null,
      sessions: [],

      setLengths: (workMins, breakMins) => set({ workMins, breakMins }),
      setTask: (taskId) => set((s) => ({ taskId, run: s.run ? { ...s.run, taskId } : null })),
      setSound: (sound) => set({ sound }),

      start: () => {
        const { run, workMins, taskId } = get();
        const now = Date.now();
        if (run?.paused) {
          set({ run: { ...run, paused: false, endsAt: now + run.left } });
        } else if (!run) {
          const totalMs = workMins * 60_000;
          set({
            run: {
              phase: 'work',
              endsAt: now + totalMs,
              left: totalMs,
              paused: false,
              totalMs,
              startedAt: now,
              taskId,
            },
          });
        }
      },

      pause: () => {
        const { run } = get();
        if (run && !run.paused) set({ run: { ...run, paused: true, left: remainingMs(run) } });
      },

      reset: () => set({ run: null }),

      finishPhase: (taskTitle) => {
        const { run, breakMins, sessions } = get();
        if (!run) return;
        const now = Date.now();

        if (run.phase === 'work') {
          const minutes = Math.round((run.totalMs - remainingMs(run, now)) / 60_000);
          const logged =
            minutes >= 1
              ? [
                  ...sessions,
                  {
                    id: crypto.randomUUID(),
                    day: toYmd(new Date(run.startedAt)),
                    startedAt: run.startedAt,
                    minutes,
                    taskTitle,
                  },
                ].slice(-MAX_SESSIONS)
              : sessions;
          const totalMs = breakMins * 60_000;
          set({
            sessions: logged,
            run: {
              phase: 'break',
              endsAt: now + totalMs,
              left: totalMs,
              paused: false,
              totalMs,
              startedAt: now,
              taskId: run.taskId,
            },
          });
        } else {
          set({ run: null });
        }
      },

      importSessions: (incoming) =>
        set((s) => ({
          sessions: [...incoming, ...s.sessions]
            .sort((a, b) => a.startedAt - b.startedAt)
            .slice(-MAX_SESSIONS),
        })),
    }),
    {
      name: 'daybook.focus',
      version: 1,
      storage: createJSONStorage(() => idbStorage),
      partialize: ({ workMins, breakMins, sound, taskId, run, sessions }) => ({
        workMins,
        breakMins,
        sound,
        taskId,
        run,
        sessions,
      }),
    },
  ),
);

export const minutesOn = (sessions: FocusSession[], day: string) =>
  sessions.filter((s) => s.day === day).reduce((sum, s) => sum + s.minutes, 0);
