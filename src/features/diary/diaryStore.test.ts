import { describe, expect, it } from 'vitest';
import {
  migrateLegacyDiary,
  promptFor,
  wordCount,
  writingStreak,
  type DiaryEntry,
} from './diaryStore';

const e = (text: string): DiaryEntry => ({
  text,
  mood: null,
  gratitude: ['', '', ''],
  voice: [],
  updated: 1,
});

describe('diary', () => {
  it('counts the writing streak back from today', () => {
    const entries = { '2026-12-26': e('a'), '2026-12-27': e('b') };
    expect(writingStreak(entries, '2026-12-28')).toBe(2);
    expect(writingStreak({ ...entries, '2026-12-28': e('c') }, '2026-12-28')).toBe(3);
    expect(writingStreak({ '2026-12-20': e('x') }, '2026-12-28')).toBe(0);
  });

  it('counts words', () => {
    expect(wordCount('  Had a calm   morning ')).toBe(4);
  });

  it('keeps the same prompt for a whole day', () => {
    expect(promptFor('2026-12-28')).toBe(promptFor('2026-12-28'));
  });

  it('brings old entries and their moods across', () => {
    const out = migrateLegacyDiary(
      { '2026-12-01': { text: 'Good day', updated: 5 }, bad: { text: 'x' } },
      { '2026-12-01': { mood: 3 }, '2026-12-02': { mood: 2 } },
    );
    expect(Object.keys(out)).toEqual(['2026-12-01']);
    expect(out['2026-12-01']).toMatchObject({ text: 'Good day', mood: 3 });
  });
});
