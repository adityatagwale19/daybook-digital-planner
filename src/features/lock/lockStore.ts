import { create } from 'zustand';

/**
 * Whether the app is unlocked in this session, and which locked pages were opened.
 * Kept in memory only, so closing the app always locks it again.
 */
interface LockState {
  unlocked: boolean;
  /** Locked pages opened with the PIN since the app was last unlocked. */
  openPages: string[];
  setUnlocked: (unlocked: boolean) => void;
  openPage: (path: string) => void;
  lockPages: () => void;
}

export const useLockStore = create<LockState>()((set) => ({
  unlocked: false,
  openPages: [],
  setUnlocked: (unlocked) => set(unlocked ? { unlocked } : { unlocked, openPages: [] }),
  openPage: (path) => set((s) => ({ openPages: [...s.openPages, path] })),
  lockPages: () => set({ openPages: [] }),
}));
