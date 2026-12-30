import { createCollection } from '@/lib/storage/createCollection';

export type BookStatus = 'want' | 'reading' | 'done';

export interface Book {
  id: string;
  title: string;
  author: string;
  status: BookStatus;
  pages: number;
  page: number;
  /** 1 to 5, 0 for none. */
  rating: number;
  /** YYYY-MM-DD it was finished. */
  finished: string | null;
  note: string;
  /** Spine colour on the shelf. */
  color: string;
  created: number;
}

export const useBooks = createCollection<Book>('books');

export const SPINES = [
  '#C2553F',
  '#3F6E8C',
  '#5E8C4A',
  '#C9973E',
  '#7A4F8C',
  '#2F2F3A',
  '#B86B8E',
  '#4A8C86',
];

export const finishedIn = (books: Book[], year: number) =>
  books.filter((b) => b.status === 'done' && b.finished?.startsWith(String(year)));

export const progressOf = (b: Book) => (b.pages > 0 ? Math.min(1, b.page / b.pages) : 0);
