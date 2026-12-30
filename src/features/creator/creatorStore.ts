import { createCollection } from '@/lib/storage/createCollection';

export const STAGES = ['Idea', 'Script', 'Shoot', 'Edit', 'Scheduled', 'Posted'] as const;
export type Stage = (typeof STAGES)[number];

export const PLATFORMS = [
  'YouTube',
  'Instagram',
  'LinkedIn',
  'X',
  'Threads',
  'Blog',
  'Podcast',
] as const;

export interface ContentPiece {
  id: string;
  title: string;
  stage: Stage;
  platform: string;
  /** Planned post date */
  date: string;
  hook: string;
  notes: string;
  created: number;
}

export const useContent = createCollection<ContentPiece>('creator');

/** Moves a piece one stage forward or back, staying inside the pipeline. */
export function stepStage(stage: Stage, by: -1 | 1): Stage {
  const i = STAGES.indexOf(stage) + by;
  return STAGES[Math.min(STAGES.length - 1, Math.max(0, i))];
}
