import { describe, expect, it } from 'vitest';
import { bingoLines, dumpLines, emptyYear, monthsOf } from './yearStore';

describe('my year', () => {
  it('counts finished bingo lines', () => {
    const cells = emptyYear().bingo;
    expect(bingoLines(cells)).toBe(0);
    [10, 11, 13, 14].forEach((i) => (cells[i].done = true)); // middle row, FREE already done
    expect(bingoLines(cells)).toBe(1);
  });

  it('lists every day, leap years included', () => {
    expect(monthsOf(2027).flat()).toHaveLength(365);
    expect(monthsOf(2028)[1]).toHaveLength(29);
  });

  it('cleans brain dump lines', () => {
    expect(dumpLines('- pay rent\n\n • call mom \n')).toEqual(['pay rent', 'call mom']);
  });
});
