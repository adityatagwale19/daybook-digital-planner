import { useEffect, useState } from 'react';
import { useEventsStore } from '@/features/calendar/eventsStore';
import { useFocusStore } from '@/features/focus/focusStore';
import { useNotesStore } from '@/features/notes/notesStore';
import { useDiaryStore } from '@/features/diary/diaryStore';
import { useGoalsStore } from '@/features/goals/goalsStore';
import { useVisionStore } from '@/features/vision/visionStore';
import { useMoneyStore } from '@/features/money/moneyStore';
import { useWealthStore } from '@/features/money/wealthStore';
import { useHabitsStore } from '@/features/habits/habitsStore';
import { useTasksStore } from '@/features/tasks/tasksStore';
import { useAppStore } from './appStore';
import { useWellbeing } from '@/features/wellbeing/wellbeingStore';

/** Every store that saves to IndexedDB. */
const STORES = [
  useAppStore,
  useTasksStore,
  useEventsStore,
  useHabitsStore,
  useFocusStore,
  useNotesStore,
  useDiaryStore,
  useGoalsStore,
  useVisionStore,
  useMoneyStore,
  useWealthStore,
  useWellbeing,
];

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
