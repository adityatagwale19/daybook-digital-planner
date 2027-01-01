import { createCollection } from '@/lib/storage/createCollection';

/*
 * Get clarity: a short set of questions for one kind of confusion, ending in one next step.
 * A question can ask for text, a list (one per line), or a pick from an earlier list.
 */

export type Question =
  | { kind: 'text'; q: string; hint?: string }
  | { kind: 'list'; q: string; hint?: string }
  | { kind: 'pick'; q: string; from: number; hint?: string };

export interface Path {
  id: string;
  label: string;
  /** How the person feels, in their words. */
  feeling: string;
  questions: Question[];
}

export const PATHS: Path[] = [
  {
    id: 'decide',
    label: 'I can’t decide',
    feeling: 'Two or more choices and I keep going round in circles',
    questions: [
      {
        kind: 'text',
        q: 'What are you trying to decide?',
        hint: 'Job offer, which course, whether to move…',
      },
      { kind: 'list', q: 'What are your options?', hint: 'One per line. “Do nothing” counts too.' },
      {
        kind: 'text',
        q: 'What matters most to you in this?',
        hint: 'Money, time with family, growth, peace of mind…',
      },
      { kind: 'pick', q: 'Which option gives you more of that?', from: 1 },
      { kind: 'text', q: 'What’s the worst that could happen with it, and could you handle it?' },
      { kind: 'text', q: 'If a friend had this choice, what would you tell them?' },
    ],
  },
  {
    id: 'stuck',
    label: 'Too much on my mind',
    feeling: 'Everything feels urgent and I don’t know what to do first',
    questions: [
      {
        kind: 'list',
        q: 'Write down everything on your mind.',
        hint: 'One per line. Don’t sort it yet.',
      },
      { kind: 'pick', q: 'Which one would make the rest easier or unnecessary?', from: 0 },
      { kind: 'text', q: 'Which of the others can wait, be dropped or be handed to someone?' },
      {
        kind: 'text',
        q: 'What is the smallest part of the first one you could do in five minutes?',
      },
    ],
  },
  {
    id: 'start',
    label: 'I don’t know where to start',
    feeling: 'I have a project or goal but no first step',
    questions: [
      {
        kind: 'text',
        q: 'What do you want to have at the end?',
        hint: 'A launched site, 5 kg lighter, a finished course…',
      },
      { kind: 'text', q: 'How will you know it’s done?' },
      {
        kind: 'text',
        q: 'What do you already have that helps?',
        hint: 'Skills, tools, people, money, time',
      },
      { kind: 'list', q: 'What’s missing?', hint: 'One per line' },
      { kind: 'pick', q: 'Which missing piece blocks everything else?', from: 3 },
    ],
  },
  {
    id: 'lost',
    label: 'I feel lost',
    feeling: 'Not sure what I want or where I’m going',
    questions: [
      { kind: 'text', q: 'When did you last feel really alive or proud? What were you doing?' },
      { kind: 'text', q: 'What drains you the most right now?' },
      { kind: 'text', q: 'If you knew you couldn’t fail, what would you try?' },
      { kind: 'text', q: 'Who do you want to be a year from now?' },
      { kind: 'text', q: 'What’s one small thing this week that moves you towards that person?' },
    ],
  },
  {
    id: 'worry',
    label: 'Something is worrying me',
    feeling: 'A worry keeps coming back',
    questions: [
      { kind: 'text', q: 'What exactly are you worried will happen?' },
      { kind: 'text', q: 'How likely is it, honestly?' },
      { kind: 'text', q: 'Which part of it can you control?' },
      { kind: 'text', q: 'If it did happen, what would you do?' },
      { kind: 'text', q: 'What can you do today about the part you control?' },
    ],
  },
];

export interface ClaritySession {
  id: string;
  path: string;
  answers: { q: string; a: string }[];
  next: string;
  created: number;
}

export const useClarity = createCollection<ClaritySession>('clarity');

/** Lines of a list answer, trimmed, without blanks. */
export const lines = (s: string) =>
  s
    .split('\n')
    .map((x) => x.replace(/^[-*•\d.)\s]+/, '').trim())
    .filter(Boolean);
