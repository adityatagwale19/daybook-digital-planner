export interface Habit {
  id: string;
  name: string;
  /** An emoji shown next to the name. */
  icon: string;
  /** Days it is planned for, 0 = Sunday. */
  days: number[];
  /** First day it counts from, YYYY-MM-DD. */
  created: string;
  archived: boolean;
  /** Habit stacking: the cue it follows, e.g. "I pour my morning tea". */
  after?: string;
}

/** Which habits were done on each day: { 'YYYY-MM-DD': [habitId] } */
export type HabitLog = Record<string, string[]>;

export const HABIT_ICONS = [
  '💧',
  '📖',
  '🚶',
  '🧘',
  '🌙',
  '💪',
  '✍️',
  '🎯',
  '🌿',
  '☀️',
  '💰',
  '🥗',
  '🙏',
  '🎸',
  '🧹',
  '📵',
];

export const HABIT_SUGGESTIONS: { name: string; icon: string }[] = [
  { name: 'Drink 2 L water', icon: '💧' },
  { name: 'Read 10 pages', icon: '📖' },
  { name: 'Walk 8,000 steps', icon: '🚶' },
  { name: 'Meditate 10 min', icon: '🧘' },
  { name: 'In bed by 11', icon: '🌙' },
  { name: 'Work out', icon: '💪' },
];
