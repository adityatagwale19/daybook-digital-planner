import { describe, expect, it } from 'vitest';
import { hoursBetween, monthSummary } from './workStore';

describe('work log', () => {
  it('counts hours, including night shifts', () => {
    expect(hoursBetween('09:30', '18:00')).toBe(8.5);
    expect(hoursBetween('22:00', '06:00')).toBe(8);
    expect(hoursBetween('', '18:00')).toBe(0);
  });

  it('summarises a month', () => {
    const s = monthSummary(
      {
        '2026-12-01': { where: 'office', in: '09:00', out: '18:00', log: '' },
        '2026-12-02': { where: 'wfh', in: '', out: '', log: '' },
        '2026-11-30': { where: 'office', in: '09:00', out: '17:00', log: '' },
      },
      '2026-12',
    );
    expect(s.counts).toEqual({ office: 1, wfh: 1, leave: 0, holiday: 0 });
    expect(s.hours).toBe(9);
  });
});
