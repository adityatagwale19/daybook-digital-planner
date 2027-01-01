import { useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useLockStore } from '@/features/lock/lockStore';
import { useAppStore } from '@/store';

/** G then a letter jumps to a page. */
export const JUMPS: Record<string, { path: string; label: string }> = {
  t: { path: 'today', label: 'Today' },
  d: { path: 'todo', label: 'To-do' },
  c: { path: 'calendar', label: 'Calendar' },
  h: { path: 'habits', label: 'Habits' },
  m: { path: 'money', label: 'Money' },
  j: { path: 'diary', label: 'Diary' },
  g: { path: 'goals', label: 'Goals' },
  v: { path: 'vision', label: 'Vision board' },
  y: { path: 'year', label: 'My year' },
  e: { path: 'more', label: 'Everything' },
};

/**
 * Keyboard shortcuts for laptops: / search, N new, L lock, ? help, and G then a letter to jump.
 * They never fire while you're typing in a box.
 */
export function useShortcuts(actions: {
  search: () => void;
  create: () => void;
  help: () => void;
}) {
  const navigate = useNavigate();

  useEffect(() => {
    let waitingForJump = 0;
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      // A closed dialog can keep focus on its old search box; that isn't typing.
      const inClosedDialog = !!el.closest('dialog:not([open])');
      if (
        !inClosedDialog &&
        el.closest('input, textarea, select, [contenteditable="true"], dialog[open]')
      )
        return;
      const k = e.key.toLowerCase();

      if (waitingForJump && Date.now() - waitingForJump < 1500 && JUMPS[k]) {
        e.preventDefault();
        waitingForJump = 0;
        navigate(`/${JUMPS[k].path}`);
        return;
      }
      waitingForJump = 0;
      if (k === '/') {
        e.preventDefault();
        actions.search();
      } else if (k === 'n') {
        e.preventDefault();
        actions.create();
      } else if (k === '?') {
        actions.help();
      } else if (k === 'l' && useAppStore.getState().security.pin) {
        useLockStore.getState().setUnlocked(false);
      } else if (k === 'g') {
        waitingForJump = Date.now();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [navigate, actions]);
}
