import { describe, expect, it } from 'vitest';
import { addDays } from '@/lib/date';
import { specialOn, toMr, upcoming, type Birthday } from './special';

const all = { pub: true, fest: true, sank: true, ekad: true, bday: true };
const mummy: Birthday = { id: 'm', name: 'Mummy', md: '03-22', year: 1970, created: 0 };

describe('special days', () => {
  it('knows festivals and vrats, and hides kinds you turn off', () => {
    expect(specialOn('2027-10-29', all, []).map((s) => s.en)).toContain('Diwali: Lakshmi Pujan');
    expect(specialOn('2027-01-03', all, [])[0].en).toBe('Saphala Ekadashi');
    expect(specialOn('2027-01-03', { ...all, ekad: false }, [])).toEqual([]);
  });

  it('shows birthdays every year with the age, in English and Marathi', () => {
    const [b] = specialOn('2027-03-22', { ...all, fest: false }, [mummy]);
    expect(b.en).toBe('Mummy’s birthday (57)');
    expect(b.mr).toContain('५७');
    expect(toMr(2027)).toBe('२०२७');
  });

  it('lists what is coming up', () => {
    const next = upcoming('2027-01-12', 5, all, [], addDays);
    expect(next.map((x) => x.s.en)).toContain('Makar Sankranti');
  });
});
