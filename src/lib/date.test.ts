import { describe, expect, it } from 'vitest';
import { addDays, daysBetween, dayOfWeek, formatTime, relativeDay } from './date';

describe('date helpers', () => {
  it('adds days across month and year ends', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2027-03-01', -1)).toBe('2027-02-28');
  });

  it('counts days between dates', () => {
    expect(daysBetween('2026-12-25', '2027-01-01')).toBe(7);
    expect(daysBetween('2026-12-25', '2026-12-20')).toBe(-5);
  });

  it('knows the weekday', () => {
    expect(dayOfWeek('2026-12-25')).toBe(5); // Friday
  });

  it('describes nearby days in words', () => {
    expect(relativeDay('2026-12-25', '2026-12-25')).toBe('Today');
    expect(relativeDay('2026-12-26', '2026-12-25')).toBe('Tomorrow');
    expect(relativeDay('2026-12-24', '2026-12-25')).toBe('Yesterday');
  });

  it('formats times the Indian way', () => {
    expect(formatTime('17:30')).toBe('5:30 pm');
    expect(formatTime('00:05')).toBe('12:05 am');
  });
});
