import { describe, expect, it } from 'vitest';
import { firstLetters, gap, memorisedCount, readStreak, sameWord } from './manifestoStore';

describe('manifesto', () => {
  it('counts the reading streak, allowing today to be still to come', () => {
    expect(readStreak(['2027-01-01', '2027-01-02', '2027-01-03'], '2027-01-03')).toBe(3);
    expect(readStreak(['2027-01-01', '2027-01-02'], '2027-01-03')).toBe(2);
    expect(readStreak(['2027-01-01'], '2027-01-03')).toBe(0);
  });

  it('makes recall prompts', () => {
    expect(firstLetters('I will build more')).toBe('I w___ b____ m___');
    expect(gap('I will build more than I consume.')).toEqual({
      before: 'I will build more than I ',
      word: 'consume',
      after: '.',
    });
    expect(sameWord('Consume!', 'consume')).toBe(true);
  });

  it('counts lines you know by heart', () => {
    expect(memorisedCount({ 0: 3, 1: 2, 2: 5 }, 3)).toBe(2);
  });
});
