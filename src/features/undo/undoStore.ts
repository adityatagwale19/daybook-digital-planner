import { create } from 'zustand';

/*
 * One "Undo" at a time, shown as a bar at the bottom of the screen for a few seconds
 * after a delete or a tick. Nothing is saved: it only lives while the app is open.
 */
interface UndoState {
  message: string;
  undo: (() => void) | null;
  id: number;
  offer: (message: string, undo: () => void) => void;
  clear: () => void;
}

export const useUndo = create<UndoState>()((set) => ({
  message: '',
  undo: null,
  id: 0,
  offer: (message, undo) => set((s) => ({ message, undo, id: s.id + 1 })),
  clear: () => set({ message: '', undo: null }),
}));

/** Shows an Undo bar. Call it right after the change, with a way to put things back. */
export const offerUndo = (message: string, undo: () => void) =>
  useUndo.getState().offer(message, undo);
