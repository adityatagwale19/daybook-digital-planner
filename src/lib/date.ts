/**
 * Dates are stored as local calendar days in YYYY-MM-DD form.
 * That keeps "due today" correct across time zones and daylight saving.
 */

const pad = (n: number) => String(n).padStart(2, '0');

export const toYmd = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export function parseYmd(ymd: string): Date {
  const [y, m, d] = ymd.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export const today = () => toYmd(new Date());

export function addDays(ymd: string, days: number): string {
  const d = parseYmd(ymd);
  d.setDate(d.getDate() + days);
  return toYmd(d);
}

/** Whole days from `from` to `to` (negative if `to` is earlier). */
export function daysBetween(from: string, to: string): number {
  return Math.round((parseYmd(to).getTime() - parseYmd(from).getTime()) / 86_400_000);
}

/** 0 = Sunday ... 6 = Saturday */
export const dayOfWeek = (ymd: string) => parseYmd(ymd).getDay();

/** "Today", "Tomorrow", "Yesterday", "Mon", or "12 Jan". */
export function relativeDay(ymd: string, from = today()): string {
  const diff = daysBetween(from, ymd);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  if (diff === -1) return 'Yesterday';
  const d = parseYmd(ymd);
  if (diff > 1 && diff < 7) return d.toLocaleDateString('en-IN', { weekday: 'short' });
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

/** "17:30" -> "5:30 pm" */
export function formatTime(hm: string): string {
  const [h, m] = hm.split(':').map(Number);
  const suffix = h >= 12 ? 'pm' : 'am';
  return `${h % 12 || 12}:${pad(m)} ${suffix}`;
}

/** Monday of the week that contains `day`. */
export const weekStart = (day: string) => addDays(day, -((parseYmd(day).getDay() + 6) % 7));
