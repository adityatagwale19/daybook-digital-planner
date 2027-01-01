import { useBooks, type Book, type BookStatus } from '@/features/books/booksStore';
import { useBirthdays, type Birthday } from '@/features/calendar/special/special';
import { useEventsStore } from '@/features/calendar/eventsStore';
import type { CalendarEvent } from '@/features/calendar/types';
import { useDiaryStore, MOODS } from '@/features/diary/diaryStore';
import { useGoalsStore } from '@/features/goals/goalsStore';
import { useHabitsStore } from '@/features/habits/habitsStore';
import { isDone, isPlanned } from '@/features/habits/streaks';
import { useListsStore, type List } from '@/features/lists/listsStore';
import { useMoneyStore, type PayMethod } from '@/features/money/moneyStore';
import { useNotesStore } from '@/features/notes/notesStore';
import { timesOn, useReminders, type Reminder } from '@/features/reminders/reminders';
import { parseCards, useStudy, type Deck } from '@/features/study/studyStore';
import { makeTask } from '@/features/tasks/tasksStore';
import { useTasksStore } from '@/features/tasks/tasksStore';
import { addDays, today } from '@/lib/date';
import {
  buildIcs,
  parseCsv,
  parseIcs,
  saveText,
  stamp,
  toCsv,
  type IcsEvent,
} from '@/lib/files/files';

/*
 * Import and export for each page. Exports are files people can open in Excel, Google
 * Sheets, a phone calendar or any notes app. Imports accept those same files back.
 */

const BYDAY = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
const header = (row: string[]) => row.map((h) => h.trim().toLowerCase());
const col = (h: string[], ...names: string[]) =>
  h.findIndex((x) => names.some((n) => x === n || x.includes(n)));
const isDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s);

/** Accepts 2027-01-31, 31/01/2027, 31-01-2027 or 2027/01/31. */
export function toYmd(s: string): string | null {
  const t = s.trim();
  let m = t.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);
  if (m) return `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`;
  m = t.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})/);
  if (m) return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
  return null;
}

/* ---------- Calendar ---------- */

export function eventToIcs(e: CalendarEvent): IcsEvent {
  let rrule: string | undefined;
  if (e.repeat) {
    rrule = `FREQ=${e.repeat.freq.toUpperCase()}`;
    if (e.repeat.freq === 'weekly' && e.repeat.days.length)
      rrule += `;BYDAY=${e.repeat.days.map((d) => BYDAY[d]).join(',')}`;
    if (e.repeat.until) rrule += `;UNTIL=${e.repeat.until.replaceAll('-', '')}`;
  }
  return {
    uid: e.id,
    title: e.title,
    date: e.date,
    time: e.time,
    durationMins: e.durationMins,
    place: e.place,
    notes: e.notes,
    rrule,
  };
}

export const birthdayToIcs = (b: Birthday): IcsEvent => ({
  uid: `bday-${b.id}`,
  title: `${b.name}’s birthday`,
  date: `${b.year ?? new Date().getFullYear()}-${b.md}`,
  time: null,
  durationMins: 0,
  rrule: 'FREQ=YEARLY',
});

export function exportCalendar() {
  const events = useEventsStore.getState().events.map(eventToIcs);
  const bdays = useBirthdays.getState().items.map(birthdayToIcs);
  return saveText(
    `daycraft-calendar-${stamp()}.ics`,
    buildIcs([...events, ...bdays], 'Daycraft'),
    'text/calendar',
  );
}

/** Events from a calendar file. Yearly all-day events named "birthday" become birthdays. */
export function importCalendar(text: string) {
  const items = parseIcs(text);
  if (!items.length) return 'No events found in that file.';
  const existing = new Set(
    useEventsStore.getState().events.map((e) => `${e.title}|${e.date}|${e.time}`),
  );
  const events: CalendarEvent[] = [];
  let bdays = 0;
  for (const it of items) {
    const freq = it.rrule?.match(/FREQ=(\w+)/)?.[1];
    if (freq === 'YEARLY' && !it.time && /birthday|bday|वाढदिवस/i.test(it.title)) {
      const name =
        it.title.replace(/[’']s\s+birthday|\s*birthday|\s*bday/gi, '').trim() || it.title;
      if (
        !useBirthdays.getState().items.some((b) => b.name === name && b.md === it.date.slice(5))
      ) {
        useBirthdays
          .getState()
          .save({ name, md: it.date.slice(5), year: null, created: Date.now() });
        bdays++;
      }
      continue;
    }
    if (existing.has(`${it.title}|${it.date}|${it.time}`)) continue;
    const days = (it.rrule?.match(/BYDAY=([A-Z,]+)/)?.[1] ?? '')
      .split(',')
      .map((d) => BYDAY.indexOf(d.slice(-2)))
      .filter((d) => d >= 0);
    const until = it.rrule?.match(/UNTIL=(\d{8})/)?.[1];
    events.push({
      id: crypto.randomUUID(),
      title: it.title,
      date: it.date,
      time: it.time,
      durationMins: it.durationMins,
      place: it.place ?? '',
      notes: it.notes ?? '',
      color: '#3D6FB4',
      repeat:
        freq === 'DAILY' || freq === 'WEEKLY' || freq === 'MONTHLY'
          ? {
              freq: freq.toLowerCase() as 'daily' | 'weekly' | 'monthly',
              days,
              until: until ? `${until.slice(0, 4)}-${until.slice(4, 6)}-${until.slice(6)}` : null,
              skip: [],
            }
          : null,
      created: Date.now(),
    });
  }
  useEventsStore.getState().addMany(events);
  return `Added ${events.length} event${events.length === 1 ? '' : 's'}${bdays ? ` and ${bdays} birthday${bdays === 1 ? '' : 's'}` : ''}.`;
}

/** Birthdays from a CSV with a name and a date column. */
export function importBirthdays(text: string) {
  const rows = parseCsv(text);
  const h = header(rows[0] ?? []);
  const hasHead = col(h, 'name') >= 0;
  const ni = hasHead ? col(h, 'name') : 0;
  const di = hasHead ? col(h, 'date', 'birth', 'dob') : 1;
  let n = 0;
  for (const r of rows.slice(hasHead ? 1 : 0)) {
    const d = toYmd(r[di] ?? '');
    if (!r[ni]?.trim() || !d) continue;
    useBirthdays.getState().save({
      name: r[ni].trim(),
      md: d.slice(5),
      year: Number(d.slice(0, 4)) > 1900 ? Number(d.slice(0, 4)) : null,
      created: Date.now(),
    });
    n++;
  }
  return n
    ? `Added ${n} birthday${n === 1 ? '' : 's'}.`
    : 'No birthdays found. Use two columns: Name, Date.';
}

/* ---------- Reminders ---------- */

export function reminderToIcs(r: Reminder): IcsEvent[] {
  const day = today();
  const base = { durationMins: 5, alarm: 0, title: r.text };
  switch (r.kind) {
    case 'daily':
      return [{ ...base, uid: r.id, date: day, time: r.time, rrule: 'FREQ=DAILY' }];
    case 'weekdays':
      return [
        { ...base, uid: r.id, date: day, time: r.time, rrule: 'FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR' },
      ];
    case 'days':
      return [
        {
          ...base,
          uid: r.id,
          date: day,
          time: r.time,
          rrule: `FREQ=WEEKLY;BYDAY=${r.days.map((d) => BYDAY[d]).join(',')}`,
        },
      ];
    case 'once':
      return [{ ...base, uid: r.id, date: r.date, time: r.time }];
    case 'interval':
      return timesOn(r, new Date()).map((t, i) => ({
        ...base,
        uid: `${r.id}-${i}`,
        date: day,
        time: t,
        rrule: 'FREQ=DAILY',
      }));
  }
}

export const exportReminders = () =>
  saveText(
    `daycraft-reminders-${stamp()}.ics`,
    buildIcs(
      useReminders
        .getState()
        .items.filter((r) => r.on)
        .flatMap(reminderToIcs),
      'Daycraft reminders',
    ),
    'text/calendar',
  );

/* ---------- Study ---------- */

export function exportTimetable() {
  const { classes } = useStudy.getState();
  const mondayOffset = (new Date().getDay() + 6) % 7;
  const monday = addDays(today(), -mondayOffset);
  const events = classes.map((c) => ({
    uid: c.id,
    title: c.subject,
    date: addDays(monday, c.day),
    time: c.start,
    durationMins: Math.max(
      15,
      Number(c.end.slice(0, 2)) * 60 +
        Number(c.end.slice(3)) -
        (Number(c.start.slice(0, 2)) * 60 + Number(c.start.slice(3))),
    ),
    place: c.room,
    rrule: 'FREQ=WEEKLY',
    alarm: 10,
  }));
  return saveText(
    `daycraft-timetable-${stamp()}.ics`,
    buildIcs(events, 'Timetable'),
    'text/calendar',
  );
}

export const exportDeck = (d: Deck) =>
  saveText(
    `${d.name.replace(/\W+/g, '-').toLowerCase() || 'deck'}.csv`,
    toCsv([
      ['Question', 'Answer', 'Box', 'Next review'],
      ...d.cards.map((c) => [c.q, c.a, c.box, c.next]),
    ]),
    'text/csv',
  );

/** Cards from a CSV (question, answer) or lines like "question | answer". Anki text exports work too. */
export function readCards(text: string) {
  if (text.includes('|') || / - /.test(text.split('\n')[0] ?? '')) return parseCards(text);
  const rows = parseCsv(text);
  const h = header(rows[0] ?? []);
  const skip = col(h, 'question', 'front') >= 0 ? 1 : 0;
  return rows
    .slice(skip)
    .filter((r) => r.length >= 2 && r[0].trim() && r[1].trim())
    .map((r) => ({ q: r[0].trim(), a: r[1].trim() }));
}

export function importCards(deckId: string, text: string) {
  const cards = readCards(text);
  if (!cards.length) return 'No cards found. Use two columns: question, answer.';
  useStudy.getState().addCards(deckId, cards, today());
  return `Added ${cards.length} card${cards.length === 1 ? '' : 's'}.`;
}

/* ---------- Habits ---------- */

/** One row per day for the last 90 days, one column per habit: ✓ done, · missed, blank not planned. */
export function habitsCsv(days = 90) {
  const { habits, log } = useHabitsStore.getState();
  const active = habits.filter((h) => !h.archived);
  const rows: string[][] = [['Date', ...active.map((h) => h.name)]];
  for (let i = 0; i < days; i++) {
    const d = addDays(today(), -i);
    rows.push([
      d,
      ...active.map((h) =>
        h.created > d || !isPlanned(h, d) ? '' : isDone(log, h, d) ? '✓' : '·',
      ),
    ]);
  }
  return toCsv(rows);
}

export const exportHabits = () =>
  saveText(`daycraft-habits-${stamp()}.csv`, habitsCsv(), 'text/csv');

/* ---------- Tasks ---------- */

export function exportTasks() {
  const { tasks } = useTasksStore.getState();
  const rows = tasks.map((t) => [
    t.title,
    t.due ?? '',
    t.time ?? '',
    t.tag,
    ['', 'Low', 'Medium', 'High'][t.priority],
    t.done ? 'Yes' : 'No',
    t.notes,
  ]);
  return saveText(
    `daycraft-tasks-${stamp()}.csv`,
    toCsv([['Title', 'Due', 'Time', 'Tag', 'Priority', 'Done', 'Notes'], ...rows]),
    'text/csv',
  );
}

/** Tasks from a CSV with a Title column, or a plain list, one task per line. */
export function importTasks(text: string) {
  const rows = parseCsv(text);
  const h = header(rows[0] ?? []);
  const ti = col(h, 'title', 'task', 'name', 'content');
  let tasks;
  if (ti >= 0) {
    const di = col(h, 'due', 'date');
    const gi = col(h, 'tag', 'label', 'project');
    const ni = col(h, 'note', 'description');
    const doneI = col(h, 'done', 'completed', 'status');
    tasks = rows
      .slice(1)
      .filter((r) => r[ti]?.trim())
      .map((r) =>
        makeTask({
          title: r[ti],
          due: di >= 0 ? toYmd(r[di] ?? '') : null,
          tag: gi >= 0 ? (r[gi] ?? '').trim().toLowerCase() : '',
          notes: ni >= 0 ? (r[ni] ?? '') : '',
          done: doneI >= 0 && /^(yes|true|1|done|completed|x)$/i.test((r[doneI] ?? '').trim()),
        }),
      );
  } else {
    tasks = text
      .split('\n')
      .map((l) => l.replace(/^\s*([-*•]|\d+[.)])?\s*(\[[ xX]\])?\s*/, '').trim())
      .filter(Boolean)
      .map((title) => makeTask({ title }));
  }
  useTasksStore.getState().addMany(tasks);
  return tasks.length
    ? `Added ${tasks.length} task${tasks.length === 1 ? '' : 's'}.`
    : 'No tasks found in that file.';
}

/* ---------- Diary, notes, goals ---------- */

export function diaryMarkdown() {
  const { entries } = useDiaryStore.getState();
  return (
    '# My diary\n\n' +
    Object.entries(entries)
      .filter(([, e]) => e.text.trim() || e.mood || e.gratitude.some((g) => g.trim()))
      .sort(([a], [b]) => b.localeCompare(a))
      .map(([d, e]) => {
        const mood = MOODS.find((m) => m.value === e.mood);
        const grat = e.gratitude.filter((g) => g.trim());
        return `## ${d}${mood ? ` ${mood.emoji} ${mood.label}` : ''}\n\n${e.text.trim()}${grat.length ? `\n\nGood things:\n${grat.map((g) => `- ${g}`).join('\n')}` : ''}`;
      })
      .join('\n\n')
  );
}

export const exportDiary = () =>
  saveText(`daycraft-diary-${stamp()}.md`, diaryMarkdown(), 'text/markdown');

export const exportNotes = () =>
  saveText(
    `daycraft-notes-${stamp()}.md`,
    useNotesStore
      .getState()
      .notes.map((n) => `# ${n.title || 'Untitled'}\n\n${n.body.trim()}`)
      .join('\n\n---\n\n'),
    'text/markdown',
  );

/** A text or Markdown file becomes a note; "---" lines split it into several notes. */
export function importNotes(text: string, fileName: string) {
  const parts = text
    .split(/\n-{3,}\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  for (const p of parts) {
    const first = p.split('\n')[0];
    const heading = first.match(/^#+\s+(.*)$/);
    const title = heading
      ? heading[1]
      : parts.length === 1
        ? fileName.replace(/\.[^.]+$/, '')
        : first.slice(0, 60);
    const body = heading ? p.slice(first.length).trim() : p;
    useNotesStore.getState().addNote({ title, body });
  }
  return `Added ${parts.length} note${parts.length === 1 ? '' : 's'}.`;
}

export const exportGoals = () =>
  saveText(
    `daycraft-goals-${stamp()}.md`,
    '# My goals\n\n' +
      useGoalsStore
        .getState()
        .goals.map(
          (g) =>
            `## ${g.title}${g.status === 'done' ? ' ✓' : ''}\n\n${g.why ? `Why: ${g.why}\n` : ''}${g.due ? `By: ${g.due}\n` : ''}${g.milestones.map((m) => `- [${m.done ? 'x' : ' '}] ${m.title}`).join('\n')}`,
        )
        .join('\n\n'),
    'text/markdown',
  );

/* ---------- Lists ---------- */

export const listText = (l: List) =>
  `${l.emoji} ${l.name}\n\n${l.items.map((i) => `- [${i.done ? 'x' : ' '}] ${i.text}${i.qty ? ` (${i.qty}${i.unit ? ` ${i.unit}` : ''})` : ''}`).join('\n')}`;

export const exportList = (l: List) =>
  saveText(`${l.name.replace(/\W+/g, '-').toLowerCase() || 'list'}.txt`, listText(l));

/** Items from a text file (one per line, checklists welcome) or a CSV's first column. */
export function readItems(text: string) {
  let lines =
    text.includes(',') && !/^\s*[-*•[]/m.test(text)
      ? parseCsv(text).map((r) => r[0] ?? '')
      : text.split('\n');
  // Daycraft's own export starts with the list's name and a blank line
  const bullet = /^\s*([-*•]|\d+[.)]|\[)/;
  if (
    lines.length > 2 &&
    !bullet.test(lines[0]) &&
    !lines[1].trim() &&
    lines.slice(2).some((l) => bullet.test(l))
  )
    lines = lines.slice(2);
  return lines
    .map((l) => ({
      text: l.replace(/^\s*([-*•]|\d+[.)])?\s*(\[[ xX]\])?\s*/, '').trim(),
      done: /^\s*([-*•]\s*)?\[[xX]\]/.test(l),
    }))
    .filter((x) => x.text);
}

export function importListFile(text: string, fileName: string) {
  const items = readItems(text);
  if (!items.length) return 'No items found in that file.';
  useListsStore.getState().save({
    name: fileName.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '),
    emoji: '📝',
    items: items.map((i) => ({
      id: crypto.randomUUID(),
      text: i.text,
      qty: '',
      unit: '',
      done: i.done,
    })),
    created: Date.now(),
  });
  return `Made a list with ${items.length} item${items.length === 1 ? '' : 's'}.`;
}

/* ---------- Books ---------- */

export const exportBooks = () =>
  saveText(
    `daycraft-books-${stamp()}.csv`,
    toCsv([
      ['Title', 'Author', 'Status', 'Pages', 'Rating', 'Finished', 'Note'],
      ...useBooks
        .getState()
        .items.map((b) => [
          b.title,
          b.author,
          b.status,
          b.pages || '',
          b.rating || '',
          b.finished ?? '',
          b.note,
        ]),
    ]),
    'text/csv',
  );

/** Books from a CSV: Daycraft's own export, or a Goodreads library export. */
export function importBooks(text: string) {
  const rows = parseCsv(text);
  const h = header(rows[0] ?? []);
  const ti = col(h, 'title');
  if (ti < 0) return 'No Title column found.';
  const ai = col(h, 'author');
  const si = col(h, 'exclusive shelf', 'status', 'shelf');
  const pi = col(h, 'number of pages', 'pages');
  const ri = col(h, 'my rating', 'rating');
  const fi = col(h, 'date read', 'finished');
  const have = new Set(useBooks.getState().items.map((b) => b.title.toLowerCase()));
  const status = (s: string): BookStatus =>
    /currently|reading/i.test(s)
      ? 'reading'
      : /^read$|done|finished/i.test(s.trim())
        ? 'done'
        : 'want';
  const colors = ['#A4485E', '#3D6FB4', '#4F7A5A', '#C99A3E', '#6B5B95'];
  let n = 0;
  for (const r of rows.slice(1)) {
    const title = (r[ti] ?? '').trim();
    if (!title || have.has(title.toLowerCase())) continue;
    const b: Omit<Book, 'id'> = {
      title,
      author: ai >= 0 ? (r[ai] ?? '').trim() : '',
      status: si >= 0 ? status(r[si] ?? '') : 'want',
      pages: pi >= 0 ? Number(r[pi]) || 0 : 0,
      page: 0,
      rating: ri >= 0 ? Math.min(5, Number(r[ri]) || 0) : 0,
      finished: fi >= 0 ? toYmd(r[fi] ?? '') : null,
      note: '',
      color: colors[n % colors.length],
      created: Date.now(),
    };
    useBooks.getState().save(b);
    n++;
  }
  return n ? `Added ${n} book${n === 1 ? '' : 's'}.` : 'No new books found.';
}

/* ---------- Money ---------- */

/** Transactions from Daycraft's CSV or a simple bank statement (date, description, amount or debit/credit). */
export function importTransactions(text: string) {
  const rows = parseCsv(text);
  const h = header(rows[0] ?? []);
  const di = col(h, 'date');
  const ai = col(h, 'amount');
  const debit = col(h, 'debit', 'withdrawal');
  const credit = col(h, 'credit', 'deposit');
  if (di < 0 || (ai < 0 && debit < 0))
    return 'Need at least a Date column and an Amount (or Debit) column.';
  const ty = col(h, 'type');
  const ci = col(h, 'category');
  const ni = col(h, 'note', 'description', 'narration', 'details', 'remarks');
  const pi = col(h, 'paid with', 'mode');
  const { categories, saveTransaction, transactions } = useMoneyStore.getState();
  const catId = (name: string) =>
    categories.find((c) => c.name.toLowerCase() === name.trim().toLowerCase())?.id ?? 'other';
  const seen = new Set(transactions.map((t) => `${t.date}|${t.amount}|${t.note}`));
  const num = (s: string | undefined) => Number((s ?? '').replace(/[₹,\s]/g, '')) || 0;
  let n = 0;
  for (const r of rows.slice(1)) {
    const date = toYmd(r[di] ?? '');
    if (!date || !isDate(date)) continue;
    let amount = ai >= 0 ? num(r[ai]) : num(r[debit]) || -num(r[credit]);
    let type: 'exp' | 'inc' = 'exp';
    if (ty >= 0 && /inc|credit/i.test(r[ty] ?? '')) type = 'inc';
    else if (ai < 0 && amount < 0) type = 'inc';
    else if (ai >= 0 && amount < 0) type = 'exp';
    amount = Math.abs(amount);
    if (!amount) continue;
    const note = ni >= 0 ? (r[ni] ?? '').trim() : '';
    if (seen.has(`${date}|${amount}|${note}`)) continue;
    const pay = pi >= 0 ? (r[pi] ?? '').trim().toLowerCase() : '';
    saveTransaction({
      type,
      amount,
      date,
      note,
      category: ci >= 0 ? catId(r[ci] ?? '') : 'other',
      pay: (['upi', 'cash', 'card', 'bank'].includes(pay) ? pay : null) as PayMethod | null,
    });
    n++;
  }
  return n
    ? `Added ${n} transaction${n === 1 ? '' : 's'}. Check their categories.`
    : 'No new transactions found.';
}
