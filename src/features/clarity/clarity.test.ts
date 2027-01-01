import { describe, expect, it } from 'vitest';
import { lines, PATHS } from './clarity';

describe('get clarity', () => {
  it('splits a list answer into clean lines', () => {
    expect(lines('- Take the job\n\n2. Stay  \n• Ask for a raise')).toEqual([
      'Take the job',
      'Stay',
      'Ask for a raise',
    ]);
  });

  it('every pick question points back to an earlier list question', () => {
    for (const p of PATHS)
      p.questions.forEach((q, i) => {
        if (q.kind === 'pick') {
          expect(q.from).toBeLessThan(i);
          expect(p.questions[q.from].kind).toBe('list');
        }
      });
  });
});
