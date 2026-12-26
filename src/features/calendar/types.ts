export interface EventRepeat {
  freq: 'daily' | 'weekly' | 'monthly';
  /** Weekdays for weekly repeats (0 = Sunday). Empty means the event's own weekday. */
  days: number[];
  /** Last day it happens, or null for no end. */
  until: string | null;
  /** Single days removed from the series. */
  skip: string[];
}

export interface CalendarEvent {
  id: string;
  title: string;
  /** First (or only) day, YYYY-MM-DD. */
  date: string;
  /** HH:MM, or null for an all-day event. */
  time: string | null;
  durationMins: number;
  place: string;
  notes: string;
  color: string;
  repeat: EventRepeat | null;
  created: number;
}

export const EVENT_COLORS = [
  '#3D6FB4',
  '#E0652B',
  '#4F7A5A',
  '#A4485E',
  '#C99A3E',
  '#6B5B95',
  '#2F7F86',
];
