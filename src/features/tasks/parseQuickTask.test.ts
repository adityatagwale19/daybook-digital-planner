import { describe, expect, it } from 'vitest';
import { parseQuickTask } from './parseQuickTask';

// Friday, 25 December 2026
const from = '2026-12-25';
const parse = (text: string) => parseQuickTask(text, from);

describe('parseQuickTask', () => {
  it('reads date, time, tag and priority', () => {
    expect(parse('Call Mom tomorrow 6pm #family !high')).toEqual({
      title: 'Call Mom',
      due: '2026-12-26',
      time: '18:00',
      tag: 'family',
      priority: 1,
      repeat: null,
    });
  });

  it('understands weekdays, counting today', () => {
    expect(parse('Team lunch friday').due).toBe('2026-12-25');
    expect(parse('Dentist on monday at 10:30am').due).toBe('2026-12-28');
    expect(parse('Dentist on monday at 10:30am').time).toBe('10:30');
  });

  it('understands calendar dates and rolls into next year', () => {
    expect(parse('Pay insurance 5 jan').due).toBe('2027-01-05');
    expect(parse('Birthday party dec 30').due).toBe('2026-12-30');
    expect(parse('Renew passport in 10 days').due).toBe('2027-01-04');
  });

  it('understands repeats', () => {
    expect(parse('Standup every weekday 9:30am #work')).toMatchObject({
      title: 'Standup',
      repeat: { type: 'weekdays' },
      due: from,
      time: '09:30',
    });
    expect(parse('Gym every monday').repeat).toEqual({ type: 'week', dow: 1 });
    expect(parse('Pay rent monthly 1 jan').repeat).toEqual({ type: 'month', dom: 1 });
  });

  it('leaves plain text alone', () => {
    expect(parse('Read 20 pages')).toMatchObject({ title: 'Read 20 pages', due: null, time: null });
  });

  it('puts tonight in the evening', () => {
    expect(parse('Call Rahul tonight')).toMatchObject({ due: from, time: '20:00' });
  });
});
