import { useAppStore } from '@/store';
import { useTasksStore } from '@/features/tasks/tasksStore';
import { migrateLegacyTasks } from '@/features/tasks/migrateLegacy';
import { useEventsStore } from '@/features/calendar/eventsStore';
import { migrateLegacyEvents } from '@/features/calendar/migrateLegacy';

/**
 * Moves data imported from the original app into each rebuilt feature.
 * Each step runs once: the old data is removed from legacyData after it moves.
 */
const STEPS: { key: string; run: (raw: unknown) => void }[] = [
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
];

export function runLegacyMigrations(): void {
  const legacy = useAppStore.getState().legacyData;
  if (!legacy) return;

  const due = STEPS.filter((step) => step.key in legacy);
  if (due.length === 0) return;

  const remaining = { ...legacy };
  for (const step of due) {
    step.run(remaining[step.key]);
    delete remaining[step.key];
  }
  useAppStore.setState({ legacyData: remaining });
}
