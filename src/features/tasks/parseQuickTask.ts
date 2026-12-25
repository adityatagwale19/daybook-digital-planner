import { addDays, dayOfWeek, parseYmd, today, toYmd } from '@/lib/date';
import type { Priority, Repeat } from './types';

export interface QuickTask {
  title: string;
  due: string | null;
  time: string | null;
  tag: string;
  priority: Priority;
  repeat: Repeat | null;
}

const DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

const dayIndex = (word: string) =>
  DAYS.findIndex((d) => d.startsWith(word.toLowerCase().slice(0, 3)));

/** The next date with this weekday, counting today. */
function nextWeekday(dow: number, from: string): string {
  return addDays(from, (dow - dayOfWeek(from) + 7) % 7);
}

/** A date this year, or next year if it has already passed. */
function upcomingDate(day: number, monthIndex: number, from: string): string | null {
  const base = parseYmd(from);
  const d = new Date(base.getFullYear(), monthIndex, day);
  if (d.getMonth() !== monthIndex) return null;
  if (toYmd(d) < from) d.setFullYear(d.getFullYear() + 1);
  return toYmd(d);
}

const to24h = (h: number, m: number, ampm?: string) => {
  let hour = h % 12;
  if (ampm?.toLowerCase() === 'pm') hour += 12;
  if (!ampm) hour = h;
  return `${String(hour).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
};

/**
 * Reads dates, times, tags, priority and repeats out of a quick-add line.
 *
 *   "Call Mom tomorrow 6pm #family !high"
 *   "Pay rent every month on 1 jan"
 *   "Standup every weekday 9:30am #work"
 */
export function parseQuickTask(input: string, from = today()): QuickTask {
  let text = ` ${input} `;
  const take = (re: RegExp) => {
    const m = text.match(re);
    if (m) text = text.replace(m[0], ' ');
    return m;
  };

  const result: QuickTask = {
    title: '',
    due: null,
    time: null,
    tag: '',
    priority: 0,
    repeat: null,
  };

  // #tag
  const tag = take(/\s#([\p{L}\p{N}_-]+)/u);
  if (tag) result.tag = tag[1].toLowerCase();

  // !high !med !low !1 !2 !3 or !!
  const pri = take(/\s!(high|h|1|medium|med|m|2|low|l|3|!)(?=\s)/i);
  if (pri) {
    const p = pri[1].toLowerCase();
    result.priority = ['high', 'h', '1', '!'].includes(p)
      ? 1
      : ['low', 'l', '3'].includes(p)
        ? 3
        : 2;
  }

  // Repeats
  if (take(/\s(every day|daily)(?=\s)/i)) result.repeat = { type: 'day' };
  else if (take(/\s(every weekday|weekdays)(?=\s)/i)) result.repeat = { type: 'weekdays' };
  else if (take(/\s(every month|monthly)(?=\s)/i)) result.repeat = { type: 'month', dom: 0 };
  else if (take(/\s(every week|weekly)(?=\s)/i)) result.repeat = { type: 'week', dow: -1 };
  else {
    const everyDay = take(/\severy (mon|tue|wed|thu|fri|sat|sun)[a-z]*(?=\s)/i);
    if (everyDay) {
      const dow = dayIndex(everyDay[1]);
      result.repeat = { type: 'week', dow };
      result.due = nextWeekday(dow, from);
    }
  }

  // Time: 5pm, 5:30 pm, at 17:30
  const ampm = take(/\s(?:at\s)?(\d{1,2})(?::(\d{2}))?\s?(am|pm)(?=\s)/i);
  if (ampm && Number(ampm[1]) <= 12)
    result.time = to24h(Number(ampm[1]), Number(ampm[2] ?? 0), ampm[3]);
  else {
    const h24 = take(/\s(?:at\s)?([01]?\d|2[0-3]):([0-5]\d)(?=\s)/);
    if (h24) result.time = to24h(Number(h24[1]), Number(h24[2]));
  }

  // Dates
  if (!result.due) {
    if (take(/\s(today)(?=\s)/i)) result.due = from;
    else if (take(/\s(tonight)(?=\s)/i)) {
      result.due = from;
      result.time ??= '20:00';
    } else if (take(/\s(tomorrow|tmrw|tmr)(?=\s)/i)) result.due = addDays(from, 1);
    else if (take(/\s(next week)(?=\s)/i)) result.due = addDays(from, 7);
    else {
      const inDays = take(/\sin (\d{1,3}) days?(?=\s)/i);
      const weekday =
        !inDays && take(/\s(?:on\s|next\s)?(mon|tue|wed|thu|fri|sat|sun)[a-z]*(?=\s)/i);
      const dayMonth =
        !inDays &&
        !weekday &&
        take(
          /\s(?:on\s)?(\d{1,2})\s(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*(?=\s)/i,
        );
      const monthDay =
        !inDays &&
        !weekday &&
        !dayMonth &&
        take(
          /\s(?:on\s)?(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s(\d{1,2})(?=\s)/i,
        );

      if (inDays) result.due = addDays(from, Number(inDays[1]));
      else if (weekday) result.due = nextWeekday(dayIndex(weekday[1]), from);
      else if (dayMonth)
        result.due = upcomingDate(
          Number(dayMonth[1]),
          MONTHS.indexOf(dayMonth[2].toLowerCase()),
          from,
        );
      else if (monthDay)
        result.due = upcomingDate(
          Number(monthDay[2]),
          MONTHS.indexOf(monthDay[1].toLowerCase()),
          from,
        );
    }
  }

  // Repeats that depend on the chosen date
  if (result.repeat?.type === 'week' && result.repeat.dow === -1)
    result.repeat.dow = dayOfWeek(result.due ?? from);
  if (result.repeat?.type === 'month' && result.repeat.dom === 0)
    result.repeat.dom = parseYmd(result.due ?? from).getDate();
  if (result.repeat && !result.due) result.due = from;

  result.title = text.replace(/\s+/g, ' ').trim();
  // If everything was a keyword, keep the original words as the title.
  if (!result.title) result.title = input.trim();
  return result;
}
