/*
 * Small helpers for moving data in and out of Daycraft as files people can open elsewhere:
 * CSV for Excel or Google Sheets, .ics for phone calendars, Markdown or text for notes.
 */

/** Saves text as a file. Shares it on phones that can, otherwise downloads it. */
export async function saveText(name: string, text: string, mime = 'text/plain') {
  // The BOM helps Excel read ₹ and Indian scripts in CSV files
  const body = mime.startsWith('text/csv') ? '\ufeff' + text : text;
  const blob = new Blob([body], { type: `${mime};charset=utf-8` });
  const file = new File([blob], name, { type: blob.type });
  if (/Android|iPhone|iPad/i.test(navigator.userAgent) && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: name });
      return;
    } catch {
      // cancelled: fall back to a download
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/** Asks for a file and reads it as text. Resolves null if nothing was chosen. */
export function pickTextFile(accept: string): Promise<{ name: string; text: string } | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = accept;
    input.onchange = async () => {
      const f = input.files?.[0];
      if (!f) return resolve(null);
      if (f.size > 5_000_000) return resolve({ name: f.name, text: '' });
      resolve({ name: f.name, text: (await f.text()).replace(/^\ufeff/, '') });
    };
    input.click();
  });
}

export const stamp = () => new Date().toISOString().slice(0, 10);

/* ---------- CSV ---------- */

const cell = (v: string | number | null | undefined) => {
  const s = v == null ? '' : String(v);
  return /[",\n\r]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
};

export const toCsv = (rows: (string | number | null | undefined)[][]) =>
  rows.map((r) => r.map(cell).join(',')).join('\n');

/** Reads CSV (or tab-separated) text into rows, handling quotes. */
export function parseCsv(text: string): string[][] {
  const sep = !text.includes(',') && text.includes('\t') ? '\t' : ',';
  const rows: string[][] = [];
  let row: string[] = [];
  let cur = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        cur += '"';
        i++;
      } else if (c === '"') quoted = false;
      else cur += c;
    } else if (c === '"') quoted = true;
    else if (c === sep) {
      row.push(cur);
      cur = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(cur);
      rows.push(row);
      row = [];
      cur = '';
    } else cur += c;
  }
  if (cur || row.length) {
    row.push(cur);
    rows.push(row);
  }
  return rows.filter((r) => r.some((x) => x.trim()));
}

/* ---------- Calendar (.ics) ---------- */

export interface IcsEvent {
  uid: string;
  title: string;
  /** YYYY-MM-DD */
  date: string;
  /** HH:MM, or null for all day */
  time: string | null;
  durationMins: number;
  place?: string;
  notes?: string;
  /** An RRULE value such as FREQ=YEARLY or FREQ=WEEKLY;BYDAY=MO */
  rrule?: string;
  /** Minutes before to ring, for alarms. */
  alarm?: number;
}

const esc = (s: string) =>
  s
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/([,;])/g, '\\$1');
const unesc = (s: string) => s.replace(/\\n/gi, '\n').replace(/\\([,;\\])/g, '$1');
const compact = (d: string) => d.replaceAll('-', '');

/** Long lines are folded at 75 characters, as calendar apps expect. */
const fold = (line: string) => {
  const out: string[] = [];
  let rest = line;
  while (rest.length > 74) {
    out.push(rest.slice(0, 74));
    rest = ' ' + rest.slice(74);
  }
  out.push(rest);
  return out.join('\r\n');
};

function addMinutes(date: string, time: string, mins: number) {
  const d = new Date(`${date}T${time}:00`);
  d.setMinutes(d.getMinutes() + mins);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}T${p(d.getHours())}${p(d.getMinutes())}00`;
}

function nextDay(date: string) {
  const d = new Date(`${date}T00:00`);
  d.setDate(d.getDate() + 1);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}`;
}

/** A calendar file phones and Google Calendar can import. Times are local (floating). */
export function buildIcs(events: IcsEvent[], name = 'Daycraft') {
  const now = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Daycraft//Planner//EN',
    `X-WR-CALNAME:${esc(name)}`,
  ];
  for (const e of events) {
    lines.push('BEGIN:VEVENT', `UID:${e.uid}@daybook`, `DTSTAMP:${now}`, `SUMMARY:${esc(e.title)}`);
    if (e.time) {
      lines.push(
        `DTSTART:${compact(e.date)}T${e.time.replace(':', '')}00`,
        `DTEND:${addMinutes(e.date, e.time, e.durationMins || 30)}`,
      );
    } else {
      lines.push(`DTSTART;VALUE=DATE:${compact(e.date)}`, `DTEND;VALUE=DATE:${nextDay(e.date)}`);
    }
    if (e.place) lines.push(`LOCATION:${esc(e.place)}`);
    if (e.notes) lines.push(`DESCRIPTION:${esc(e.notes)}`);
    if (e.rrule) lines.push(`RRULE:${e.rrule}`);
    if (e.alarm != null)
      lines.push(
        'BEGIN:VALARM',
        'ACTION:DISPLAY',
        `DESCRIPTION:${esc(e.title)}`,
        `TRIGGER:-PT${e.alarm}M`,
        'END:VALARM',
      );
    lines.push('END:VEVENT');
  }
  lines.push('END:VCALENDAR');
  return lines.map(fold).join('\r\n') + '\r\n';
}

/** Reads events from a calendar file (Google Calendar, Outlook, phone exports). */
export function parseIcs(text: string): IcsEvent[] {
  const lines = text.replace(/\r?\n[ \t]/g, '').split(/\r?\n/);
  const out: IcsEvent[] = [];
  let cur: Record<string, string> | null = null;
  let depth = 0;
  for (const line of lines) {
    if (line === 'BEGIN:VEVENT') {
      cur = {};
      depth = 0;
      continue;
    }
    if (!cur) continue;
    if (line.startsWith('BEGIN:')) depth++;
    else if (line.startsWith('END:') && line !== 'END:VEVENT') depth--;
    else if (line === 'END:VEVENT') {
      const start = cur.DTSTART ?? '';
      const m = start.match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2}))?/);
      if (m) {
        const date = `${m[1]}-${m[2]}-${m[3]}`;
        const time = m[4] ? `${m[4]}:${m[5]}` : null;
        let durationMins = 60;
        const e = (cur.DTEND ?? '').match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})/);
        if (time && e) {
          const a = new Date(`${date}T${time}:00`).getTime();
          const b = new Date(`${e[1]}-${e[2]}-${e[3]}T${e[4]}:${e[5]}:00`).getTime();
          if (b > a) durationMins = Math.round((b - a) / 60000);
        }
        out.push({
          uid: cur.UID ?? `${date}-${out.length}`,
          title: unesc(cur.SUMMARY ?? 'Event'),
          date,
          time,
          durationMins,
          place: cur.LOCATION ? unesc(cur.LOCATION) : undefined,
          notes: cur.DESCRIPTION ? unesc(cur.DESCRIPTION) : undefined,
          rrule: cur.RRULE,
        });
      }
      cur = null;
      continue;
    } else if (depth === 0) {
      const i = line.indexOf(':');
      if (i > 0) cur[line.slice(0, i).split(';')[0].toUpperCase()] = line.slice(i + 1);
    }
  }
  return out;
}
