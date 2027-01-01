import { createCollection } from '@/lib/storage/createCollection';

/** Sticky-note colours for the Ideas board. */
export const NOTE_COLORS = ['#FFE88A', '#FFC9D6', '#C8E3FF', '#CFF0C5', '#E7DBFF'];

export interface Idea {
  id: string;
  text: string;
  tag: string;
  color: string;
  pinned: boolean;
  created: number;
}

export const useIdeas = createCollection<Idea>('ideas');
