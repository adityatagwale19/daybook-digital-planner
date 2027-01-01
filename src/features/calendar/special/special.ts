import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { createCollection } from '@/lib/storage/createCollection';
import { idbStorage } from '@/lib/storage/idbStorage';
import { OBSERVANCES, type ObsKind } from './observances';

/** Festivals, vrats and birthdays shown on the calendar, in English, Marathi or both. */

export type SpecialKind = ObsKind | 'bday';
export type CalLang = 'en' | 'mr' | 'both';

export const KINDS: Record<SpecialKind, { en: string; mr: string; color: string }> = {
  pub: { en: 'Public holidays', mr: 'सार्वजनिक सुट्ट्या', color: '#C0392B' },
  fest: { en: 'Festivals', mr: 'सण-उत्सव', color: '#E0652B' },
  sank: { en: 'Sankashti Chaturthi', mr: 'संकष्टी चतुर्थी', color: '#C99A3E' },
  ekad: { en: 'Ekadashi', mr: 'एकादशी', color: '#6B5B95' },
  bday: { en: 'Birthdays', mr: 'वाढदिवस', color: '#D6456F' },
};

export interface Birthday {
  id: string;
  name: string;
  /** MM-DD */
  md: string;
  /** Birth year, if known, to show the age. */
  year: number | null;
  created: number;
}

export const useBirthdays = createCollection<Birthday>('birthdays');

interface CalPrefs {
  lang: CalLang;
  show: Record<SpecialKind, boolean>;
  setLang: (l: CalLang) => void;
  toggle: (k: SpecialKind) => void;
}

export const useCalPrefs = create<CalPrefs>()(
  persist(
    (set) => ({
      lang: 'en',
      show: { pub: true, fest: true, sank: true, ekad: true, bday: true },
      setLang: (lang) => set({ lang }),
      toggle: (k) => set((s) => ({ show: { ...s.show, [k]: !s.show[k] } })),
    }),
    {
      name: 'daybook.calprefs',
      version: 1,
      storage: createJSONStorage(() => idbStorage),
      partialize: ({ lang, show }) => ({ lang, show }),
    },
  ),
);

export interface SpecialDay {
  id: string;
  kind: SpecialKind;
  en: string;
  mr: string;
  note?: string;
}

const BY_DAY = new Map<string, SpecialDay[]>();
for (const [d, k, en, mr, v] of OBSERVANCES) {
  const list = BY_DAY.get(d) ?? [];
  list.push({ id: `${d}-${en}`, kind: k, en, mr, note: v ? `Vaishnava: ${v}` : undefined });
  BY_DAY.set(d, list);
}

/** The first and last years with built-in days. */
export const OBS_YEARS = [...new Set(OBSERVANCES.map((o) => o[0].slice(0, 4)))];

const MR_DIGITS = '०१२३४५६७८९';
export const toMr = (n: number | string) =>
  String(n).replace(/[0-9]/g, (c) => MR_DIGITS[Number(c)]);

/** Everything special on a day, filtered by what the person chose to show. */
export function specialOn(
  day: string,
  show: Record<SpecialKind, boolean>,
  birthdays: Birthday[],
): SpecialDay[] {
  const out = (BY_DAY.get(day) ?? []).filter((o) => show[o.kind]);
  if (show.bday) {
    const md = day.slice(5);
    const y = Number(day.slice(0, 4));
    for (const b of birthdays) {
      if (b.md !== md && !(b.md === '02-29' && md === '02-28' && y % 4 !== 0)) continue;
      const age = b.year ? y - b.year : null;
      out.push({
        id: `bday-${b.id}`,
        kind: 'bday',
        en: `${b.name}’s birthday${age && age > 0 ? ` (${age})` : ''}`,
        mr: `${b.name} यांचा वाढदिवस${age && age > 0 ? ` (${toMr(age)})` : ''}`,
      });
    }
  }
  return out;
}

export const nameIn = (s: SpecialDay, lang: CalLang) =>
  lang === 'mr' ? s.mr : lang === 'both' ? `${s.en} · ${s.mr}` : s.en;

/** The next few special days from a date, for "coming up". */
export function upcoming(
  from: string,
  days: number,
  show: Record<SpecialKind, boolean>,
  birthdays: Birthday[],
  addDays: (d: string, n: number) => string,
) {
  const out: { day: string; s: SpecialDay }[] = [];
  for (let i = 0; i < days; i++) {
    const d = addDays(from, i);
    for (const s of specialOn(d, show, birthdays)) out.push({ day: d, s });
  }
  return out;
}

export const MR_MONTHS = [
  'जानेवारी',
  'फेब्रुवारी',
  'मार्च',
  'एप्रिल',
  'मे',
  'जून',
  'जुलै',
  'ऑगस्ट',
  'सप्टेंबर',
  'ऑक्टोबर',
  'नोव्हेंबर',
  'डिसेंबर',
];
export const MR_WEEKDAYS = ['सोम', 'मंगळ', 'बुध', 'गुरु', 'शुक्र', 'शनि', 'रवि'];
