import { useTasksStore } from '@/features/tasks/tasksStore';
import { useEventsStore } from './eventsStore';
import { eventsOn, layoutBlocks, toMinutes, type Block } from './occurrences';

/** Everything that happens on a day: events, and tasks that have that date. */
export function useDayItems(day: string) {
  const events = useEventsStore((s) => s.events);
  const tasks = useTasksStore((s) => s.tasks);

  const dayEvents = eventsOn(events, day);
  const dayTasks = tasks.filter((t) => t.due === day);

  const blocks: Block[] = layoutBlocks([
    ...dayEvents
      .filter((e) => e.time)
      .map((e) => ({
        id: e.id,
        kind: 'event' as const,
        title: e.title,
        start: toMinutes(e.time!),
        duration: e.durationMins,
        color: e.color,
      })),
    ...dayTasks
      .filter((t) => t.time)
      .map((t) => ({
        id: t.id,
        kind: 'task' as const,
        title: t.title,
        start: toMinutes(t.time!),
        duration: t.estimateMins ?? 30,
        color: 'var(--acc)',
        done: t.done,
      })),
  ]);

  return {
    allDay: dayEvents.filter((e) => !e.time),
    timedEvents: dayEvents.filter((e) => e.time),
    untimedTasks: dayTasks.filter((t) => !t.time),
    timedTasks: dayTasks.filter((t) => t.time),
    blocks,
    events: dayEvents,
    tasks: dayTasks,
  };
}
