import { specialOn, useBirthdays, useCalPrefs } from './special';

/** Special days for a date, with the person's language and show settings applied. */
export function useSpecial(day: string) {
  const show = useCalPrefs((s) => s.show);
  const lang = useCalPrefs((s) => s.lang);
  const birthdays = useBirthdays((s) => s.items);
  return { list: specialOn(day, show, birthdays), lang, show, birthdays };
}
