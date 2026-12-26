import { describe, expect, it } from 'vitest';
import { makeEvent } from './eventsStore';
import { migrateLegacyEvents } from './migrateLegacy';
import { eventsOn, layoutBlocks, occursOn } from './occurrences';

const weekly = makeEvent({
  title: 'Yoga',
  date: '2026-12-21', // Monday
  time: '07:00',
  repeat: { freq: 'weekly', days: [1, 3], until: '2027-01-31', skip: ['2026-12-23'] },
});

describe('occursOn', () => {
  it('follows weekly days, end date and skipped days', () => {
    expect(occursOn(weekly, '2026-12-28')).toBe(true); // Monday
    expect(occursOn(weekly, '2026-12-30')).toBe(true); // Wednesday
    expect(occursOn(weekly, '2026-12-29')).toBe(false); // Tuesday
    expect(occursOn(weekly, '2026-12-23')).toBe(false); // skipped
    expect(occursOn(weekly, '2027-02-01')).toBe(false); // after the end
    expect(occursOn(weekly, '2026-12-14')).toBe(false); // before the start
  });

  it('repeats monthly on the same date', () => {
    const rent = makeEvent({
      title: 'Rent',
      date: '2026-12-05',
      repeat: { freq: 'monthly', days: [], until: null, skip: [] },
    });
    expect(occursOn(rent, '2027-01-05')).toBe(true);
    expect(occursOn(rent, '2027-01-06')).toBe(false);
  });

  it('lists all-day events before timed ones', () => {
    const allDay = makeEvent({ title: 'Holiday', date: '2026-12-28' });
    expect(eventsOn([weekly, allDay], '2026-12-28').map((e) => e.title)).toEqual([
      'Holiday',
      'Yoga',
    ]);
  });
});

describe('layoutBlocks', () => {
  it('puts overlapping blocks side by side', () => {
    const blocks = layoutBlocks([
      { id: 'a', kind: 'event', title: 'A', start: 540, duration: 60, color: '' },
      { id: 'b', kind: 'event', title: 'B', start: 570, duration: 60, color: '' },
      { id: 'c', kind: 'event', title: 'C', start: 720, duration: 30, color: '' },
    ]);
    const byId = Object.fromEntries(blocks.map((b) => [b.id, b]));
    expect([byId.a.lane, byId.b.lane, byId.a.lanes]).toEqual([0, 1, 2]);
    expect([byId.c.lane, byId.c.lanes]).toEqual([0, 1]);
  });
});

describe('migrating old events', () => {
  it('maps the old repeat rule and all-day flag', () => {
    const [ev] = migrateLegacyEvents([
      {
        id: 'e1',
        title: 'Class',
        d: '2026-12-01',
        time: '18:00',
        mins: 90,
        allDay: false,
        rr: { freq: 'WEEKLY', days: [2] },
      },
    ]);
    expect(ev).toMatchObject({
      date: '2026-12-01',
      time: '18:00',
      durationMins: 90,
      repeat: { freq: 'weekly', days: [2] },
    });
  });
});
