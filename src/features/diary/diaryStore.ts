import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { del, set as idbSet } from 'idb-keyval';
import { addDays, today } from '@/lib/date';
import { idbStorage } from '@/lib/storage/idbStorage';

/** 1 = low, 2 = okay, 3 = good, 4 = great (same scale as the original app). */
export type Mood = 1 | 2 | 3 | 4;

export interface VoiceNote {
  id: string;
  created: number;
  seconds: number;
}

export interface DiaryEntry {
  text: string;
  mood: Mood | null;
  gratitude: string[];
  voice: VoiceNote[];
  updated: number;
}

export const MOODS: { value: Mood; emoji: string; label: string }[] = [
  { value: 1, emoji: '😔', label: 'Low' },
  { value: 2, emoji: '😐', label: 'Okay' },
  { value: 3, emoji: '🙂', label: 'Good' },
  { value: 4, emoji: '😄', label: 'Great' },
];

export const PROMPTS = [
  'What went well today?',
  'What drained your energy?',
  'Who made your day better?',
  'What did you learn?',
  'What would make tomorrow great?',
  'What are you looking forward to?',
  'What are you avoiding, and why?',
  'One thing you want to remember from today',
];

const emptyEntry = (): DiaryEntry => ({
  text: '',
  mood: null,
  gratitude: ['', '', ''],
  voice: [],
  updated: 0,
});

/** Voice recordings are stored as separate blobs, so the diary itself stays small. */
export const voiceKey = (id: string) => `daybook.voice.${id}`;

interface DiaryState {
  entries: Record<string, DiaryEntry>;
  updateEntry: (day: string, change: Partial<DiaryEntry>) => void;
  addVoice: (day: string, blob: Blob, seconds: number) => Promise<void>;
  removeVoice: (day: string, id: string) => Promise<void>;
  importEntries: (entries: Record<string, DiaryEntry>) => void;
}

export const useDiaryStore = create<DiaryState>()(
  persist(
    (set, get) => ({
      entries: {},

      updateEntry: (day, change) =>
        set((s) => ({
          entries: {
            ...s.entries,
            [day]: { ...emptyEntry(), ...s.entries[day], ...change, updated: Date.now() },
          },
        })),

      addVoice: async (day, blob, seconds) => {
        const note: VoiceNote = { id: crypto.randomUUID(), created: Date.now(), seconds };
        await idbSet(voiceKey(note.id), blob);
        const entry = get().entries[day] ?? emptyEntry();
        get().updateEntry(day, { voice: [...entry.voice, note] });
      },

      removeVoice: async (day, id) => {
        await del(voiceKey(id));
        const entry = get().entries[day];
        if (entry) get().updateEntry(day, { voice: entry.voice.filter((v) => v.id !== id) });
      },

      importEntries: (incoming) =>
        set((s) => {
          const entries = { ...s.entries };
          for (const [day, e] of Object.entries(incoming))
            if (!entries[day]?.text) entries[day] = e;
          return { entries };
        }),
    }),
    {
      name: 'daybook.diary',
      version: 1,
      storage: createJSONStorage(() => idbStorage),
      partialize: ({ entries }) => ({ entries }),
    },
  ),
);

export const entryOf = (entries: Record<string, DiaryEntry>, day: string) =>
  entries[day] ?? emptyEntry();

export const hasWriting = (e: DiaryEntry | undefined) =>
  !!e && (e.text.trim() !== '' || e.gratitude.some((g) => g.trim()) || e.voice.length > 0);

/** Days in a row with an entry, counting back from today (today can still be empty). */
export function writingStreak(entries: Record<string, DiaryEntry>, day = today()): number {
  let d = hasWriting(entries[day]) ? day : addDays(day, -1);
  let n = 0;
  while (hasWriting(entries[d]) && n < 5000) {
    n++;
    d = addDays(d, -1);
  }
  return n;
}

export const wordCount = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;

/** Same prompt all day, a new one each day. */
export function promptFor(day: string): string {
  const n = Math.floor(new Date(day).getTime() / 86_400_000);
  return PROMPTS[((n % PROMPTS.length) + PROMPTS.length) % PROMPTS.length];
}

/** Old diary: { day: { text } } with moods stored separately in days[day].mood. */
export function migrateLegacyDiary(
  rawDiary: unknown,
  rawDays: unknown,
): Record<string, DiaryEntry> {
  const out: Record<string, DiaryEntry> = {};
  const days =
    rawDays && typeof rawDays === 'object' ? (rawDays as Record<string, { mood?: unknown }>) : {};
  if (!rawDiary || typeof rawDiary !== 'object') return out;

  for (const [day, value] of Object.entries(rawDiary as Record<string, unknown>)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !value || typeof value !== 'object') continue;
    const v = value as { text?: unknown; updated?: unknown };
    const text = typeof v.text === 'string' ? v.text : '';
    const mood = days[day]?.mood;
    if (!text.trim() && !mood) continue;
    out[day] = {
      ...emptyEntry(),
      text,
      mood: mood === 1 || mood === 2 || mood === 3 || mood === 4 ? mood : null,
      updated: typeof v.updated === 'number' ? v.updated : 0,
    };
  }
  return out;
}
