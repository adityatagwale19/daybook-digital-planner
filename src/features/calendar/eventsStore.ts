import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { idbStorage } from '@/lib/storage/idbStorage';
import { EVENT_COLORS, type CalendarEvent } from './types';

export type NewEvent = Pick<CalendarEvent, 'title' | 'date'> &
  Partial<Omit<CalendarEvent, 'id' | 'created'>>;

export function makeEvent(input: NewEvent): CalendarEvent {
  return {
    time: null,
    durationMins: 60,
    place: '',
    notes: '',
    color: EVENT_COLORS[0],
    repeat: null,
    ...input,
    title: input.title.trim(),
    id: crypto.randomUUID(),
    created: Date.now(),
  };
}

interface EventsState {
  events: CalendarEvent[];
  addEvent: (input: NewEvent) => CalendarEvent;
  updateEvent: (id: string, change: Partial<CalendarEvent>) => void;
  removeEvent: (id: string) => void;
  /** Removes one day from a repeating event, leaving the rest of the series. */
  skipDay: (id: string, day: string) => void;
  addMany: (events: CalendarEvent[]) => void;
}

export const useEventsStore = create<EventsState>()(
  persist(
    (set) => ({
      events: [],
      addEvent: (input) => {
        const ev = makeEvent(input);
        set((s) => ({ events: [...s.events, ev] }));
        return ev;
      },
      updateEvent: (id, change) =>
        set((s) => ({ events: s.events.map((e) => (e.id === id ? { ...e, ...change } : e)) })),
      removeEvent: (id) => set((s) => ({ events: s.events.filter((e) => e.id !== id) })),
      skipDay: (id, day) =>
        set((s) => ({
          events: s.events.map((e) =>
            e.id === id && e.repeat
              ? { ...e, repeat: { ...e.repeat, skip: [...e.repeat.skip, day] } }
              : e,
          ),
        })),
      addMany: (events) => set((s) => ({ events: [...s.events, ...events] })),
    }),
    {
      name: 'daybook.events',
      version: 1,
      storage: createJSONStorage(() => idbStorage),
      partialize: ({ events }) => ({ events }),
    },
  ),
);
