import { describe, expect, it } from 'vitest';
import { cgpa, gpa, parseCards, review, type Card } from './studyStore';

const card: Card = { id: 'c', q: 'Q', a: 'A', box: 1, next: '2027-01-01' };

describe('study', () => {
  it('moves flashcards through Leitner boxes', () => {
    const r = review(card, true, '2027-01-01');
    expect(r).toMatchObject({ box: 2, next: '2027-01-03' });
    expect(review({ ...card, box: 5 }, true, '2027-01-01')).toMatchObject({
      box: 5,
      next: '2027-01-17',
    });
    expect(review({ ...card, box: 4 }, false, '2027-01-01')).toMatchObject({
      box: 1,
      next: '2027-01-01',
    });
  });

  it('works out SGPA and CGPA with credits', () => {
    const sem = [
      { id: '1', name: 'Maths', credits: 4, grade: 'O' },
      { id: '2', name: 'Physics', credits: 2, grade: 'B' },
      { id: '3', name: 'Elective', credits: 3, grade: '' },
    ];
    expect(gpa(sem, 10)).toBeCloseTo(8.67, 2);
    expect(cgpa([{ id: 's', name: 'S1', subjects: sem }], 10)).toBeCloseTo(8.67, 2);
    expect(gpa([], 10)).toBeNull();
  });

  it('reads cards from pasted lines', () => {
    expect(parseCards('Capital of India | New Delhi\nH2O - Water\nnothing here')).toEqual([
      { q: 'Capital of India', a: 'New Delhi' },
      { q: 'H2O', a: 'Water' },
    ]);
  });
});
