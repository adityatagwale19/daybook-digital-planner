import { addDays, dayOfWeek, parseYmd } from '@/lib/date';
import type { Repeat } from './types';

const ORDINAL = (n: number) => {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
};

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** The first day on or after `from` that matches the rule. */
export function firstOccurrence(rule: Repeat, from: string): string {
  let day = from;
  // A month always contains the target within 31 days (short months fall back to their last day).
  for (let i = 0; i < 62; i++) {
    if (matches(rule, day)) return day;
    day = addDays(day, 1);
  }
  return from;
}

/** The next day after `after` that matches the rule. */
export const nextOccurrence = (rule: Repeat, after: string) =>
  firstOccurrence(rule, addDays(after, 1));

function matches(rule: Repeat, ymd: string): boolean {
  const dow = dayOfWeek(ymd);
  switch (rule.type) {
    case 'day':
      return true;
    case 'weekdays':
      return dow >= 1 && dow <= 5;
    case 'week':
      return dow === rule.dow;
    case 'month': {
      const d = parseYmd(ymd);
      const lastDay = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
      return d.getDate() === Math.min(rule.dom, lastDay);
    }
  }
}

export function repeatLabel(rule: Repeat | null): string {
  if (!rule) return '';
  switch (rule.type) {
    case 'day':
      return 'Every day';
    case 'weekdays':
      return 'Weekdays';
    case 'week':
      return `Every ${WEEKDAYS[rule.dow]}`;
    case 'month':
      return `Monthly on the ${ORDINAL(rule.dom)}`;
  }
}
