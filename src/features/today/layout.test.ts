import { describe, expect, it } from 'vitest';
import { applyRoles, cardOrder } from './layout';

describe('today layout and roles', () => {
  it('keeps the saved order, puts the manifesto first and other new cards at the end', () => {
    const order = cardOrder(['money', 'top', 'gone']);
    expect(order.slice(0, 3)).toEqual(['manifesto', 'money', 'top']);
    expect(cardOrder(['top', 'manifesto']).slice(0, 2)).toEqual(['top', 'manifesto']);
    expect(order).toContain('score');
    expect(order).not.toContain('gone');
  });

  it('roles pick pages, tabs and cards', () => {
    const s = applyRoles(['student'], ['today', 'study', 'lead', 'creator'], ['today']);
    expect(s.hiddenPages).toEqual(['lead', 'creator']);
    expect(s.tabs).toEqual(['today', 'study', 'todo']);
    expect(s.todayOff).toContain('breakfree');
    expect(applyRoles([], ['today'], []).hiddenPages).toEqual([]);
  });
});
