import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  bestMs,
  formatDuration,
  migrateLegacyQuit,
  moneySaved,
  topTriggers,
  totalFreeDays,
  useBreakFree,
} from './breakFreeStore';

const DAY = 86_400_000;
const store = () => useBreakFree.getState();

describe('Break free', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 30, 12, 0));
    useBreakFree.setState({ quits: [] });
  });
  afterEach(() => vi.useRealTimers());

  it('keeps the best streak and total free days after a slip', () => {
    const q = store().add('smoking', { costPerDay: 200 });
    vi.advanceTimersByTime(10 * DAY);
    store().slip(q.id, 'Stress', 'Bad day at work');
    vi.advanceTimersByTime(2 * DAY);

    const after = store().quits[0];
    expect(Math.round(bestMs(after) / DAY)).toBe(10);
    expect(totalFreeDays(after)).toBe(12);
    expect(moneySaved(after)).toBe(2400);
    expect(after.slips).toHaveLength(1);
  });

  it('never starts a streak in the future', () => {
    const q = store().add('alcohol', { start: Date.now() + DAY });
    expect(q.start).toBeLessThanOrEqual(Date.now());
  });

  it('finds the most common triggers', () => {
    const q = store().add('social');
    store().logUrge(q.id, { level: 3, trigger: 'Bored', passed: true });
    store().logUrge(q.id, { level: 4, trigger: 'Bored', passed: true });
    store().logUrge(q.id, { level: 2, trigger: 'Late night', passed: false });
    expect(topTriggers(store().quits[0])[0]).toEqual(['Bored', 2]);
  });

  it('formats durations', () => {
    expect(formatDuration(3 * DAY + 4 * 3600_000 + 12 * 60_000)).toBe('3d 4h 12m');
    expect(formatDuration(45 * 60_000 + 10_000)).toBe('45m 10s');
  });

  it('migrates items from the old app', () => {
    const [q] = migrateLegacyQuit({
      items: [
        {
          id: 'q1',
          kind: 'alcohol',
          start: '2026-12-01T00:00:00.000Z',
          cost: 300,
          best: DAY,
          freeTotal: DAY,
          why: ['My kids'],
          contact: { name: 'Rahul', phone: '98' },
          steps: { why: true, date: true },
        },
        { id: 'bad', kind: 'nope' },
      ],
    });
    expect(q).toMatchObject({
      kind: 'alcohol',
      costPerDay: 300,
      why: ['My kids'],
      support: { name: 'Rahul', phone: '98' },
    });
    expect(q.steps).toEqual(['why', 'date']);
  });
});
