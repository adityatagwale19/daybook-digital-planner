import { describe, expect, it } from 'vitest';
import { dueNow, nextTime, timesOn, type Reminder } from './reminders';

const make = (over: Partial<Reminder>): Reminder => ({
  id: 'r',
  text: 'Test',
  kind: 'daily',
  time: '08:00',
  days: [],
  date: '',
  everyHours: 2,
  until: '21:00',
  on: true,
  lastFired: '',
  created: 0,
  ...over,
});

// Friday 1 January 2027
const at = (hm: string, day = 1) =>
  new Date(2027, 0, day, Number(hm.slice(0, 2)), Number(hm.slice(3, 5)));

describe('reminders', () => {
  it('works out the times for each kind', () => {
    expect(
      timesOn(
        make({ kind: 'interval', time: '09:00', until: '15:00', everyHours: 2 }),
        at('00:00'),
      ),
    ).toEqual(['09:00', '11:00', '13:00', '15:00']);
    expect(timesOn(make({ kind: 'weekdays' }), at('00:00', 2))).toEqual([]); // Saturday
    expect(timesOn(make({ kind: 'days', days: [5] }), at('00:00'))).toEqual(['08:00']); // Friday
    expect(timesOn(make({ kind: 'once', date: '2027-01-02' }), at('00:00'))).toEqual([]);
  });

  it('fires once per slot, and catches a slot missed by a few minutes', () => {
    const r = make({});
    expect(dueNow([r], at('07:59'))).toHaveLength(0);
    expect(dueNow([r], at('08:03'))[0].slot).toBe('2027-01-01 08:00');
    expect(dueNow([{ ...r, lastFired: '2027-01-01 08:00' }], at('08:03'))).toHaveLength(0);
    expect(dueNow([r], at('08:10'))).toHaveLength(0);
    expect(dueNow([{ ...r, on: false }], at('08:00'))).toHaveLength(0);
  });

  it('finds the next time', () => {
    expect(nextTime(make({}), at('09:00'))?.getDate()).toBe(2);
    expect(
      nextTime(make({ kind: 'interval', time: '09:00', until: '21:00' }), at('09:30'))?.getHours(),
    ).toBe(11);
  });
});
