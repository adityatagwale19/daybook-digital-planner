import { describe, expect, it } from 'vitest';
import { migrateLegacyLists, parseItem } from './listsStore';

describe('list items', () => {
  it('reads quantity and unit from either end', () => {
    expect(parseItem('2 kg rice')).toMatchObject({ text: 'rice', qty: '2', unit: 'kg' });
    expect(parseItem('Milk 1 L')).toMatchObject({ text: 'Milk', qty: '1', unit: 'L' });
    expect(parseItem('6 eggs')).toMatchObject({ text: 'eggs', qty: '6', unit: '' });
    expect(parseItem('Bread')).toMatchObject({ text: 'Bread', qty: '' });
  });

  it('migrates old lists', () => {
    const [l] = migrateLegacyLists([
      { id: 'a', name: 'Shop', items: [{ text: 'Soap', done: true }, { bad: 1 }] },
      'x',
    ]);
    expect(l.name).toBe('Shop');
    expect(l.items).toHaveLength(1);
    expect(l.items[0]).toMatchObject({ text: 'Soap', done: true });
  });
});
