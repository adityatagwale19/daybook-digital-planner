import { describe, expect, it } from 'vitest';
import { quadrantOf } from './matrix';
import { makeTask } from './tasksStore';

const day = '2026-12-25';

describe('Eisenhower matrix', () => {
  it('places tasks by priority and due date', () => {
    expect(quadrantOf(makeTask({ title: 'a', priority: 1, due: day }), day)).toBe('do');
    expect(quadrantOf(makeTask({ title: 'b', priority: 2, due: '2027-01-10' }), day)).toBe('plan');
    expect(quadrantOf(makeTask({ title: 'c', priority: 3, due: '2026-12-26' }), day)).toBe('quick');
    expect(quadrantOf(makeTask({ title: 'd', priority: 0, due: null }), day)).toBe('drop');
  });
});
