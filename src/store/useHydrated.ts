import { useEffect, useState } from 'react';
import { useTasksStore } from '@/features/tasks/tasksStore';
import { useAppStore } from './appStore';

/** Every store that saves to IndexedDB. */
const STORES = [useAppStore, useTasksStore];

const allHydrated = () => STORES.every((s) => s.persist.hasHydrated());

/** True once saved data has been loaded from IndexedDB for every store. */
export function useHydrated(): boolean {
  const [hydrated, setHydrated] = useState(allHydrated);

  useEffect(() => {
    if (hydrated) return;
    const check = () => allHydrated() && setHydrated(true);
    const unsubs = STORES.map((s) => s.persist.onFinishHydration(check));
    check();
    return () => unsubs.forEach((u) => u());
  }, [hydrated]);

  return hydrated;
}
