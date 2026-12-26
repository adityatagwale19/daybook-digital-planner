import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { minutesOn, remainingMs, useFocusStore } from './focusStore';
import { migrateLegacyFocus } from './migrateLegacy';

const store = () => useFocusStore.getState();

describe('focus timer', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 26, 10, 0));
    useFocusStore.setState({ workMins: 25, breakMins: 5, run: null, sessions: [], taskId: null });
  });
  afterEach(() => vi.useRealTimers());

  it('keeps time from the end moment, so it survives the tab sleeping', () => {
    store().start();
    vi.advanceTimersByTime(10 * 60_000);
    expect(remainingMs(store().run!)).toBe(15 * 60_000);
  });

  it('pauses and resumes without losing time', () => {
    store().start();
    vi.advanceTimersByTime(5 * 60_000);
    store().pause();
    vi.advanceTimersByTime(60 * 60_000);
    expect(remainingMs(store().run!)).toBe(20 * 60_000);
    store().start();
    vi.advanceTimersByTime(60_000);
    expect(remainingMs(store().run!)).toBe(19 * 60_000);
  });

  it('logs a finished work phase and starts the break', () => {
    store().start();
    vi.advanceTimersByTime(25 * 60_000);
    store().finishPhase('Write blog');
    expect(store().sessions).toHaveLength(1);
    expect(store().sessions[0]).toMatchObject({
      minutes: 25,
      taskTitle: 'Write blog',
      day: '2026-12-26',
    });
    expect(store().run?.phase).toBe('break');
    expect(minutesOn(store().sessions, '2026-12-26')).toBe(25);

    store().finishPhase('');
    expect(store().run).toBeNull();
  });

  it('does not log a phase stopped in under a minute', () => {
    store().start();
    vi.advanceTimersByTime(20_000);
    store().finishPhase('');
    expect(store().sessions).toHaveLength(0);
  });
});

describe('migrating old focus data', () => {
  it('keeps lengths and sessions', () => {
    const result = migrateLegacyFocus({
      work: 50,
      brk: 10,
      sessions: [{ d: '2026-12-01', t: 1, mins: 50, task: 'Study' }],
    });
    expect(result.workMins).toBe(50);
    expect(result.sessions[0]).toMatchObject({
      day: '2026-12-01',
      minutes: 50,
      taskTitle: 'Study',
    });
  });
});
