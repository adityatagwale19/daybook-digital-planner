import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { createCollection } from '@/lib/storage/createCollection';
import { idbStorage } from '@/lib/storage/idbStorage';

export type Attendance = 'office' | 'wfh' | 'leave' | 'holiday';

export const ATTENDANCE: { id: Attendance; label: string; emoji: string }[] = [
  { id: 'office', label: 'Office', emoji: '🏢' },
  { id: 'wfh', label: 'Home', emoji: '🏠' },
  { id: 'leave', label: 'Leave', emoji: '🌴' },
  { id: 'holiday', label: 'Holiday', emoji: '🎉' },
];

export interface WorkDay {
  where: Attendance | null;
  in: string;
  out: string;
  /** What got done: one line per item. */
  log: string;
}

interface WorkLogState {
  days: Record<string, WorkDay>;
  /** Office days a month the company expects (hybrid policy), 0 for none. */
  officeTarget: number;
  updateDay: (day: string, change: Partial<WorkDay>) => void;
  setOfficeTarget: (n: number) => void;
}

export const emptyWorkDay = (): WorkDay => ({ where: null, in: '', out: '', log: '' });

export const useWorkLog = create<WorkLogState>()(
  persist(
    (set) => ({
      days: {},
      officeTarget: 0,
      updateDay: (day, change) =>
        set((s) => ({
          days: { ...s.days, [day]: { ...emptyWorkDay(), ...s.days[day], ...change } },
        })),
      setOfficeTarget: (officeTarget) => set({ officeTarget }),
    }),
    {
      name: 'daybook.worklog',
      version: 1,
      storage: createJSONStorage(() => idbStorage),
      partialize: ({ days, officeTarget }) => ({ days, officeTarget }),
    },
  ),
);

export interface Meeting {
  id: string;
  title: string;
  date: string;
  time: string;
  people: string;
  notes: string;
  /** Follow-ups, one per line. */
  actions: string;
}

export const useMeetings = createCollection<Meeting>('meetings');

/** Hours between two HH:MM times (handles a shift past midnight). */
export function hoursBetween(start: string, end: string): number {
  if (!start || !end) return 0;
  const [h1, m1] = start.split(':').map(Number);
  const [h2, m2] = end.split(':').map(Number);
  let mins = h2 * 60 + m2 - (h1 * 60 + m1);
  if (mins < 0) mins += 24 * 60;
  return mins / 60;
}

export function monthSummary(days: Record<string, WorkDay>, month: string) {
  const counts: Record<Attendance, number> = { office: 0, wfh: 0, leave: 0, holiday: 0 };
  let hours = 0;
  for (const [d, w] of Object.entries(days)) {
    if (!d.startsWith(month)) continue;
    if (w.where) counts[w.where]++;
    hours += hoursBetween(w.in, w.out);
  }
  return { counts, hours };
}
