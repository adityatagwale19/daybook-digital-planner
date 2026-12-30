/** Pages that only some people need. Core pages (Today, To-do, Calendar, Habits, Money...) always show. */
export const OPTIONAL_PAGES = [
  'work',
  'study',
  'learn',
  'creator',
  'lead',
  'fitness',
  'break-free',
];

export const ROLES: { id: string; label: string; emoji: string; pages: string[] }[] = [
  { id: 'work', label: 'I work a job', emoji: '💼', pages: ['work'] },
  { id: 'study', label: 'I’m studying', emoji: '🎓', pages: ['study', 'learn'] },
  { id: 'creator', label: 'I create content', emoji: '🎬', pages: ['creator'] },
  { id: 'lead', label: 'I lead a team', emoji: '🧭', pages: ['lead', 'work'] },
  { id: 'fitness', label: 'I’m getting fit', emoji: '💪', pages: ['fitness'] },
  { id: 'learn', label: 'I’m learning a skill', emoji: '📚', pages: ['learn'] },
  { id: 'quit', label: 'I want to quit a habit', emoji: '🛡️', pages: ['break-free'] },
];

/** Optional pages to hide for the chosen roles. Choosing nothing shows everything. */
export function hiddenFor(roleIds: string[]): string[] {
  if (roleIds.length === 0) return [];
  const keep = new Set(ROLES.filter((r) => roleIds.includes(r.id)).flatMap((r) => r.pages));
  return OPTIONAL_PAGES.filter((p) => !keep.has(p));
}
