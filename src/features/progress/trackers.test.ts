import { describe, expect, it } from 'vitest';
import { partsFromLines, perDay, trackerProgress, type Tracker } from './trackers';

const t = (done: number, total: number, due = '2027-01-10'): Tracker => ({
  id: 'x',
  title: 'Physics',
  due,
  link: '',
  notes: '',
  created: 0,
  parts: Array.from({ length: total }, (_, i) => ({
    id: String(i),
    title: `T${i}`,
    done: i < done,
  })),
});

describe('study and learning trackers', () => {
  it('measures progress', () => {
    expect(trackerProgress(t(3, 12))).toBe(0.25);
  });

  it('works out topics a day to be ready', () => {
    expect(perDay(t(2, 12), 4)).toBe(3);
    expect(perDay(t(12, 12), 4)).toBeNull();
    expect(perDay(t(0, 5, ''), 4)).toBeNull();
  });

  it('keeps ticked topics when the list is edited', () => {
    const before = t(1, 2).parts;
    expect(partsFromLines(['T0', 'New one'], before)[0]).toEqual(before[0]);
  });
});
