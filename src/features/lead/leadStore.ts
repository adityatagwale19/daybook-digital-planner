import { createCollection } from '@/lib/storage/createCollection';

export interface Person {
  id: string;
  name: string;
  role: string;
  /** Next 1:1, YYYY-MM-DD */
  next: string;
  /** How often 1:1s happen, in days */
  every: number;
  notes: string;
  /** Things to bring up next time, one per line */
  agenda: string;
}

export interface Decision {
  id: string;
  date: string;
  decision: string;
  why: string;
  owner: string;
}

export const usePeople = createCollection<Person>('team');
export const useDecisions = createCollection<Decision>('decisions');
