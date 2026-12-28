import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { idbStorage } from '@/lib/storage/idbStorage';

export const NOTE_COLORS = ['#F3E3B5', '#DCEBD3', '#DCE6F3', '#F2DCE0', '#E6DEF2', '#ECEAE4'];

export interface Note {
  id: string;
  title: string;
  body: string;
  color: string;
  pinned: boolean;
  created: number;
  updated: number;
}

interface NotesState {
  notes: Note[];
  addNote: (input: Partial<Omit<Note, 'id' | 'created' | 'updated'>>) => Note;
  updateNote: (id: string, change: Partial<Note>) => void;
  removeNote: (id: string) => void;
  addMany: (notes: Note[]) => void;
}

export const useNotesStore = create<NotesState>()(
  persist(
    (set) => ({
      notes: [],
      addNote: (input) => {
        const now = Date.now();
        const note: Note = {
          title: '',
          body: '',
          color: NOTE_COLORS[0],
          pinned: false,
          ...input,
          id: crypto.randomUUID(),
          created: now,
          updated: now,
        };
        set((s) => ({ notes: [note, ...s.notes] }));
        return note;
      },
      updateNote: (id, change) =>
        set((s) => ({
          notes: s.notes.map((n) => (n.id === id ? { ...n, ...change, updated: Date.now() } : n)),
        })),
      removeNote: (id) => set((s) => ({ notes: s.notes.filter((n) => n.id !== id) })),
      addMany: (notes) => set((s) => ({ notes: [...s.notes, ...notes] })),
    }),
    {
      name: 'daybook.notes',
      version: 1,
      storage: createJSONStorage(() => idbStorage),
      partialize: ({ notes }) => ({ notes }),
    },
  ),
);

/** Pinned first, then most recently changed. Matches title or body. */
export function filterNotes(notes: Note[], query: string): Note[] {
  const q = query.trim().toLowerCase();
  return notes
    .filter((n) => !q || n.title.toLowerCase().includes(q) || n.body.toLowerCase().includes(q))
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updated - a.updated);
}

/** Old "ideas" were a single text field. The first line becomes the title if the idea is long. */
export function migrateLegacyIdeas(raw: unknown): Note[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((item) => {
    if (!item || typeof item !== 'object') return [];
    const i = item as Record<string, unknown>;
    if (typeof i.id !== 'string' || typeof i.text !== 'string' || !i.text.trim()) return [];
    const text = i.text.trim();
    const [first, ...rest] = text.split('\n');
    const split = rest.length > 0 && first.length <= 80;
    const created = typeof i.created === 'number' ? i.created : Date.now();
    return [
      {
        id: i.id,
        title: split ? first : '',
        body: split ? rest.join('\n').trim() : text,
        color: typeof i.color === 'string' ? i.color : NOTE_COLORS[0],
        pinned: i.pinned === true,
        created,
        updated: created,
      },
    ];
  });
}
