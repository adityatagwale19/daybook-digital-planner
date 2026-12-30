import { clear, get, set } from 'idb-keyval';
import { beforeEach, describe, expect, it } from 'vitest';
import { exportFullBackup, parseFullBackup, summariseFull } from './fullBackup';

describe('full backup', () => {
  beforeEach(() => clear());

  it('includes every store but not photos or voice notes', async () => {
    await set('daybook.tasks', JSON.stringify({ state: { tasks: [{ id: 1 }, { id: 2 }] } }));
    await set('daybook.img.abc', 'blob');
    await set('other.app', 'x');
    const parsed = parseFullBackup(JSON.parse(await exportFullBackup()));
    expect(Object.keys(parsed!.stores)).toEqual(['daybook.tasks']);
    expect(summariseFull(parsed!)).toContain('2 tasks');
  });

  it('ignores foreign keys and damaged entries on restore', () => {
    const parsed = parseFullBackup({
      app: 'daybook',
      format: 'full-v1',
      exported: 1,
      stores: { 'evil.key': '{}', 'daybook.notes': 'not json', 'daybook.money': '{"state":{}}' },
    });
    expect(Object.keys(parsed!.stores)).toEqual(['daybook.money']);
  });

  it('rejects other files', async () => {
    expect(parseFullBackup({ app: 'other' })).toBeNull();
    expect(await get('daybook.tasks')).toBeUndefined();
  });
});
