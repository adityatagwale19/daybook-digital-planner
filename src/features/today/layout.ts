/** The cards on Today, in their default order. The greeting at the top always stays first. */
export const TODAY_CARDS = [
  { id: 'manifesto', label: 'My manifesto' },
  { id: 'score', label: 'Day score' },
  { id: 'rituals', label: 'Morning plan and evening shutdown' },
  { id: 'late', label: 'Late tasks' },
  { id: 'review', label: 'Review reminder' },
  { id: 'top', label: 'Top 3' },
  { id: 'tasks', label: 'Today’s tasks' },
  { id: 'habits', label: 'Habits' },
  { id: 'wellbeing', label: 'Water and check-in' },
  { id: 'money', label: 'Money' },
  { id: 'breakfree', label: 'Break free' },
] as const;

export type TodayCardId = (typeof TODAY_CARDS)[number]['id'];
const ALL = TODAY_CARDS.map((c) => c.id) as TodayCardId[];

/** The saved order, with any new cards added at the end and unknown ones dropped. */
export function cardOrder(saved: string[] | undefined): TodayCardId[] {
  const known = (saved ?? []).filter((id): id is TodayCardId => (ALL as string[]).includes(id));
  const missing = ALL.filter((id) => !known.includes(id));
  // The manifesto is for the morning, so it joins at the top even for a saved layout
  const first = missing.filter((id) => id === 'manifesto');
  return [...first, ...known, ...missing.filter((id) => id !== 'manifesto')];
}

export type Density = 'compact' | 'normal' | 'comfy';

/**
 * Roles: pick what you do and Daycraft shows the pages, bottom tabs and Today cards for it.
 * Pages from every chosen role are shown; the first role picks the tabs.
 */
export const ROLES = {
  student: {
    emoji: '🎓',
    label: 'Student',
    blurb: 'Timetable, syllabus, assignments, flashcards and grades',
    pages: [
      'study',
      'focus',
      'habits',
      'learn',
      'roadmaps',
      'money',
      'diary',
      'goals',
      'vision',
      'review',
      'assistant',
      'lists',
    ],
    tabs: ['today', 'study', 'todo'],
    cards: ['manifesto', 'top', 'tasks', 'score', 'habits', 'wellbeing', 'rituals', 'late'],
  },
  office: {
    emoji: '💼',
    label: 'Office professional',
    blurb: 'Work log, meetings, focus, money and learning',
    pages: [
      'work',
      'focus',
      'habits',
      'money',
      'learn',
      'diary',
      'lists',
      'review',
      'insights',
      'assistant',
      'notes',
      'reminders',
    ],
    tabs: ['today', 'todo', 'work'],
    cards: [
      'manifesto',
      'top',
      'tasks',
      'rituals',
      'late',
      'score',
      'habits',
      'wellbeing',
      'money',
    ],
  },
  leader: {
    emoji: '🚀',
    label: 'Founder or leader',
    blurb: 'OKRs, key numbers, decisions, delegation and reviews',
    pages: [
      'lead',
      'work',
      'focus',
      'money',
      'goals',
      'roadmaps',
      'ideas',
      'review',
      'insights',
      'assistant',
      'notes',
      'year',
    ],
    tabs: ['today', 'lead', 'todo'],
    cards: ['manifesto', 'top', 'tasks', 'rituals', 'score', 'late', 'review'],
  },
  creator: {
    emoji: '🎬',
    label: 'Content creator',
    blurb: 'Content pipeline, ideas, carousels, vision board',
    pages: [
      'creator',
      'ideas',
      'vision',
      'carousel',
      'focus',
      'habits',
      'money',
      'assistant',
      'insights',
      'timeline',
    ],
    tabs: ['today', 'creator', 'todo'],
    cards: ['manifesto', 'top', 'tasks', 'score', 'habits', 'rituals'],
  },
  freelance: {
    emoji: '🧑‍💻',
    label: 'Freelancer',
    blurb: 'Clients and projects, hours, money and focus',
    pages: [
      'work',
      'creator',
      'focus',
      'money',
      'lead',
      'learn',
      'review',
      'assistant',
      'timeline',
      'reminders',
    ],
    tabs: ['today', 'todo', 'money'],
    cards: ['manifesto', 'top', 'tasks', 'late', 'money', 'score', 'habits'],
  },
  home: {
    emoji: '🏡',
    label: 'Home and family',
    blurb: 'Lists, money, birthdays, health and self-care',
    pages: [
      'lists',
      'money',
      'habits',
      'fitness',
      'selfcare',
      'diary',
      'manifest',
      'vision',
      'assistant',
      'reminders',
    ],
    tabs: ['today', 'todo', 'lists'],
    cards: ['manifesto', 'top', 'tasks', 'habits', 'wellbeing', 'money', 'score'],
  },
  growth: {
    emoji: '🌱',
    label: 'Self-growth',
    blurb: 'Habits, goals, roadmaps, manifesting and reflection',
    pages: [
      'habits',
      'goals',
      'year',
      'roadmaps',
      'vision',
      'manifest',
      'rules',
      'selfcare',
      'diary',
      'insights',
      'clarity',
      'books',
    ],
    tabs: ['today', 'habits', 'goals'],
    cards: ['manifesto', 'score', 'rituals', 'top', 'habits', 'wellbeing', 'tasks', 'breakfree'],
  },
} as const;

export type RoleId = keyof typeof ROLES;

/** Settings for a set of roles: which pages to hide, the bottom tabs and Today's cards. */
export function applyRoles(roles: RoleId[], allPages: string[], alwaysShown: string[]) {
  if (!roles.length)
    return {
      hiddenPages: [] as string[],
      tabs: undefined,
      todayCards: undefined,
      todayOff: [] as string[],
    };
  const show = new Set<string>([
    ...alwaysShown,
    'reminders',
    ...roles.flatMap((r) => ROLES[r].pages),
  ]);
  const cards = [...new Set(roles.flatMap((r) => ROLES[r].cards as readonly string[]))];
  return {
    hiddenPages: allPages.filter((p) => !show.has(p)),
    tabs: [...ROLES[roles[0]].tabs] as string[],
    todayCards: cardOrder(cards),
    todayOff: ALL.filter((id) => !cards.includes(id)),
  };
}
