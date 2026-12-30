import { describe, expect, it } from 'vitest';
import { finishedIn, progressOf, type Book } from '@/features/books/booksStore';
import { daysUntil, isOpen, upcoming } from './momentsStore';

describe('moments and books', () => {
  it('counts days and sorts upcoming countdowns', () => {
    const a = { id: 'a', title: 'Trip', date: '2027-01-10', emoji: '✈️' };
    const b = { id: 'b', title: 'Birthday', date: '2027-01-03', emoji: '🎂' };
    const old = { id: 'c', title: 'Old', date: '2026-01-01', emoji: '🎉' };
    expect(daysUntil(a, '2027-01-01')).toBe(9);
    expect(upcoming([a, b, old], '2027-01-01').map((c) => c.id)).toEqual(['b', 'a']);
  });

  it('keeps a capsule sealed until its day', () => {
    const c = { id: 'x', letter: 'hi', opens: '2028-01-01', written: '2027-01-01' };
    expect(isOpen(c, '2027-12-31')).toBe(false);
    expect(isOpen(c, '2028-01-01')).toBe(true);
  });

  it('tracks books finished this year and reading progress', () => {
    const base = { author: '', pages: 200, page: 50, rating: 0, note: '', color: '', created: 0 };
    const books: Book[] = [
      { ...base, id: '1', title: 'A', status: 'done', finished: '2027-02-01' },
      { ...base, id: '2', title: 'B', status: 'done', finished: '2026-05-01' },
      { ...base, id: '3', title: 'C', status: 'reading', finished: null },
    ];
    expect(finishedIn(books, 2027)).toHaveLength(1);
    expect(progressOf(books[2])).toBe(0.25);
  });
});
