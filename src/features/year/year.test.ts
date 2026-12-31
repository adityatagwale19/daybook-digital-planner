import { describe, expect, it } from 'vitest';
import { bingoLines, dumpLines, emptyYear, monthsOf } from './yearStore';
import {
  actionAtCell,
  areaAtBlock,
  areaComplete,
  blankGrid,
  changeAction,
  gridTotals,
  starterGrid,
} from './planGrid';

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

describe('plan grid', () => {
  it('maps blocks and cells around the middle', () => {
    expect([0, 3, 4, 5, 8].map(areaAtBlock)).toEqual([0, 3, -1, 4, 7]);
    expect([0, 4, 8].map(actionAtCell)).toEqual([0, -1, 7]);
  });

  it('counts done squares and complete areas', () => {
    let g = starterGrid(2027);
    expect(gridTotals(g)).toEqual({ done: 0, planned: 64, areasDone: 0 });
    for (let i = 0; i < 8; i++) g = changeAction(g, 2, i, { done: true });
    expect(gridTotals(g)).toEqual({ done: 8, planned: 64, areasDone: 1 });
    expect(areaComplete(g.areas[2])).toBe(true);
  });

  it('ignores empty squares in a blank grid', () => {
    let g = blankGrid(2027);
    expect(gridTotals(g).planned).toBe(0);
    g = changeAction(g, 0, 0, { text: 'Run 5 km', done: true });
    expect(gridTotals(g)).toEqual({ done: 1, planned: 1, areasDone: 1 });
  });
});
