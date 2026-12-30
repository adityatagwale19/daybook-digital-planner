import { useAppStore } from '@/store';
import { useTasksStore } from '@/features/tasks/tasksStore';
import { migrateLegacyTasks } from '@/features/tasks/migrateLegacy';
import { useHabitsStore } from '@/features/habits/habitsStore';
import { migrateLegacyHabits } from '@/features/habits/migrateLegacy';
import { useFocusStore } from '@/features/focus/focusStore';
import { migrateLegacyFocus } from '@/features/focus/migrateLegacy';
import { migrateLegacyIdeas, useNotesStore } from '@/features/notes/notesStore';
import { migrateLegacyDiary, useDiaryStore } from '@/features/diary/diaryStore';
import { migrateLegacyGoals, useGoalsStore } from '@/features/goals/goalsStore';
import { migrateLegacyVision } from '@/features/vision/migrateLegacy';
import { useVisionStore } from '@/features/vision/visionStore';
import { migrateLegacyMoney } from '@/features/money/migrateLegacy';
import { useMoneyStore } from '@/features/money/moneyStore';
import { migrateLegacyWealth, useWealthStore } from '@/features/money/wealthStore';
import { migrateLegacyLists, useListsStore } from '@/features/lists/listsStore';
import { migrateLegacyQuit, useBreakFree } from '@/features/breakfree/breakFreeStore';
import { useEventsStore } from '@/features/calendar/eventsStore';
import { migrateLegacyEvents } from '@/features/calendar/migrateLegacy';

/**
 * Moves data imported from the original app into each rebuilt feature.
 * Each step runs once: the old data is removed from legacyData after it moves.
 */
const STEPS: { key: string; run: (raw: unknown, all: Record<string, unknown>) => void }[] = [
  {
    key: 'tasks',
    run: (raw) => {
      const existing = new Set(useTasksStore.getState().tasks.map((t) => t.id));
      useTasksStore.getState().addMany(migrateLegacyTasks(raw).filter((t) => !existing.has(t.id)));
    },
  },
  {
    key: 'events',
    run: (raw) => {
      const existing = new Set(useEventsStore.getState().events.map((e) => e.id));
      useEventsStore
        .getState()
        .addMany(migrateLegacyEvents(raw).filter((e) => !existing.has(e.id)));
    },
  },
  {
    // The habit log moves with the habits.
    key: 'habits',
    run: (raw, all) => {
      const { habits, log } = migrateLegacyHabits(raw, all.habitLog);
      useHabitsStore.getState().importAll(habits, log);
      delete all.habitLog;
    },
  },
  {
    key: 'focus',
    run: (raw) => {
      const { sessions, workMins, breakMins } = migrateLegacyFocus(raw);
      const store = useFocusStore.getState();
      store.importSessions(sessions);
      if (workMins && breakMins && !store.run) store.setLengths(workMins, breakMins);
    },
  },
  {
    // The old app called notes "ideas".
    key: 'ideas',
    run: (raw) => {
      const existing = new Set(useNotesStore.getState().notes.map((n) => n.id));
      useNotesStore.getState().addMany(migrateLegacyIdeas(raw).filter((n) => !existing.has(n.id)));
    },
  },
  {
    // Moods lived in a separate "days" map in the old app.
    key: 'diary',
    run: (raw, all) => useDiaryStore.getState().importEntries(migrateLegacyDiary(raw, all.days)),
  },
  {
    key: 'goals',
    run: (raw) => {
      const existing = new Set(useGoalsStore.getState().goals.map((g) => g.id));
      useGoalsStore.getState().addMany(migrateLegacyGoals(raw).filter((g) => !existing.has(g.id)));
    },
  },
  {
    // Photos are converted in the background; the step itself returns straight away.
    key: 'vision',
    run: (raw, all) => {
      void migrateLegacyVision(raw, all.images).then((tiles) => {
        const existing = new Set(useVisionStore.getState().tiles.map((t) => t.id));
        useVisionStore.getState().addMany(tiles.filter((t) => !existing.has(t.id)));
      });
    },
  },
  {
    key: 'money',
    run: (raw) => useMoneyStore.getState().importLegacy(migrateLegacyMoney(raw)),
  },
  {
    key: 'wealth',
    run: (raw) => useWealthStore.getState().importLegacy(migrateLegacyWealth(raw)),
  },
  {
    key: 'lists',
    run: (raw) => useListsStore.getState().addMany(migrateLegacyLists(raw)),
  },
  {
    key: 'quit',
    run: (raw) => useBreakFree.getState().importAll(migrateLegacyQuit(raw)),
  },
];

export function runLegacyMigrations(): void {
  const legacy = useAppStore.getState().legacyData;
  if (!legacy) return;

  const due = STEPS.filter((step) => step.key in legacy);
  if (due.length === 0) return;

  const remaining = { ...legacy };
  for (const step of due) {
    step.run(remaining[step.key], remaining);
    delete remaining[step.key];
  }
  useAppStore.setState({ legacyData: remaining });
}
