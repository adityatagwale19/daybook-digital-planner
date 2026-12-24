import { create } from 'zustand';

/**
 * Whether the app is unlocked in this session.
 * Kept in memory only, so closing the app always locks it again.
 */
interface LockState {
  unlocked: boolean;
  setUnlocked: (unlocked: boolean) => void;
}

export const useLockStore = create<LockState>()((set) => ({
  unlocked: false,
  setUnlocked: (unlocked) => set({ unlocked }),
}));
