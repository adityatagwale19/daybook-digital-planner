import { useAppStore } from '@/store';
import { useTasksStore } from '@/features/tasks/tasksStore';
import { migrateLegacyTasks } from '@/features/tasks/migrateLegacy';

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
