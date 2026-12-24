import { useEffect } from 'react';
import { useAppStore } from '@/store';
import { useLockStore } from './lockStore';

/** Locks the app when it has been in the background for longer than the chosen time. */
export function useAutoLock(): void {
  const minutes = useAppStore((s) => s.settings.autoLockMinutes);
  const hasPin = useAppStore((s) => s.security.pin !== null);

  useEffect(() => {
    if (!hasPin) return;
    let hiddenAt = 0;

    const onChange = () => {
      if (document.visibilityState === 'hidden') {
        hiddenAt = Date.now();
      } else if (hiddenAt && Date.now() - hiddenAt >= minutes * 60_000) {
        useLockStore.getState().setUnlocked(false);
      }
    };

    document.addEventListener('visibilitychange', onChange);
    return () => document.removeEventListener('visibilitychange', onChange);
  }, [minutes, hasPin]);
}
