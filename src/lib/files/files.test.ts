import { describe, expect, it } from 'vitest';
import { buildIcs, parseCsv, parseIcs, toCsv } from './files';

describe('file helpers', () => {
  it('writes and reads CSV with commas, quotes and new lines', () => {
    const rows = [
      ['Name', 'Note'],
      ['Milk, 2L', 'said "now"\nplease'],
    ];
    expect(parseCsv(toCsv(rows))).toEqual(rows);
    expect(parseCsv('a\tb\nc\td')).toEqual([
      ['a', 'b'],
      ['c', 'd'],
    ]);
  });

  it('round-trips events through a calendar file', () => {
    const ics = buildIcs([
      {
        uid: '1',
        title: 'Team sync, weekly',
        date: '2027-01-04',
        time: '10:30',
        durationMins: 45,
        rrule: 'FREQ=WEEKLY',
        alarm: 10,
      },
      {
        uid: '2',
        title: 'Mummy’s birthday',
        date: '2027-03-22',
        time: null,
        durationMins: 0,
        rrule: 'FREQ=YEARLY',
      },
    ]);
    expect(ics).toContain('DTSTART:20270104T103000');
    expect(ics).toContain('TRIGGER:-PT10M');
    const back = parseIcs(ics);
    expect(back[0]).toMatchObject({
      title: 'Team sync, weekly',
      date: '2027-01-04',
      time: '10:30',
      durationMins: 45,
      rrule: 'FREQ=WEEKLY',
    });
    expect(back[1]).toMatchObject({ date: '2027-03-22', time: null });
  });
});
