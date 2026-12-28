import { describe, expect, it } from 'vitest';
import { filterNotes, migrateLegacyIdeas, type Note } from './notesStore';

const note = (over: Partial<Note>): Note => ({
  id: crypto.randomUUID(),
  title: '',
  body: '',
  color: '',
  pinned: false,
  created: 0,
  updated: 0,
  ...over,
});

describe('notes', () => {
  it('puts pinned notes first, then the newest', () => {
    const list = filterNotes(
      [
        note({ title: 'old', updated: 1 }),
        note({ title: 'new', updated: 5 }),
        note({ title: 'pin', pinned: true }),
      ],
      '',
    );
    expect(list.map((n) => n.title)).toEqual(['pin', 'new', 'old']);
  });

  it('searches title and body', () => {
    const list = filterNotes(
      [note({ title: 'Trip' }), note({ body: 'Goa trip packing' }), note({ body: 'Recipes' })],
      'trip',
    );
    expect(list).toHaveLength(2);
  });

  it('turns old ideas into notes', () => {
    const [a, b] = migrateLegacyIdeas([
      {
        id: '1',
        text: 'App idea\nA planner for kids',
        color: '#DCEBD3',
        pinned: true,
        created: 10,
      },
      { id: '2', text: 'Short one' },
      { id: '3', text: '   ' },
    ]);
    expect(a).toMatchObject({ title: 'App idea', body: 'A planner for kids', pinned: true });
    expect(b).toMatchObject({ title: '', body: 'Short one' });
  });
});
