import { createCollection } from '@/lib/storage/createCollection';

/*
 * Roadmaps: a learning path you play level by level. Levels open in order: a level opens when
 * every level before it is done or skipped. Levels next to each other with the same unit form a
 * chapter. Boss levels are bigger tests and give more XP.
 */

export type LevelStatus = 'todo' | 'learning' | 'done' | 'skipped';

export interface Level {
  id: string;
  title: string;
  unit: string;
  notes: string;
  link: string;
  boss: boolean;
  status: LevelStatus;
  doneAt: number | null;
}

export interface Roadmap {
  id: string;
  title: string;
  color: string;
  levels: Level[];
  created: number;
}

export const useRoadmaps = createCollection<Roadmap>('roadmaps');

export const COLORS = ['#E0652B', '#3D6FB4', '#4F7A5A', '#6B5B95', '#A4485E', '#2F7F86'];
export const XP = { level: 10, boss: 50, unit: 25, roadmap: 100 };
export const passed = (l: Level) => l.status === 'done' || l.status === 'skipped';

let n = 0;
const newId = () =>
  `${Date.now().toString(36)}-${(n++).toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

/** Turns an outline into levels. "Unit:" lines start a chapter, "- item" lines are levels. */
export function parseOutline(text: string): Level[] {
  const levels: Level[] = [];
  let unit = 'Start';
  const lines = text.split(/\r?\n/).filter((x) => x.trim());
  const isItem = (s: string) => /^([-*+•]|\d+[.)])\s+/.test(s.trim());
  lines.forEach((raw, i) => {
    let s = raw.trim();
    const heading = s.match(/^#{1,6}\s+(.*)$/);
    if (heading) {
      unit = heading[1].replace(/:$/, '').trim();
      return;
    }
    const item = isItem(s);
    const indented = /^\s+/.test(raw);
    if (!item && !indented && (s.endsWith(':') || (lines[i + 1] && isItem(lines[i + 1])))) {
      unit = s.replace(/:$/, '').trim();
      return;
    }
    if (item) s = s.replace(/^([-*+•]|\d+[.)])\s+/, '');
    if (item && indented && levels.length) {
      const last = levels[levels.length - 1];
      last.notes = last.notes ? `${last.notes} · ${s}` : s;
      return;
    }
    let boss = false;
    let status: LevelStatus = 'todo';
    const cb = s.match(/^\[( |x|X)\]\s*(.*)$/);
    if (cb) {
      status = cb[1] === ' ' ? 'todo' : 'done';
      s = cb[2];
    }
    if (/^(!|★)\s*/.test(s)) {
      boss = true;
      s = s.replace(/^(!|★)\s*/, '');
    }
    const url = s.match(/https?:\/\/\S+/);
    if (url) s = s.replace(url[0], '').trim();
    if (!s) return;
    levels.push({
      id: newId(),
      title: s,
      unit,
      notes: '',
      link: url?.[0] ?? '',
      boss,
      status,
      doneAt: null,
    });
  });
  return levels;
}

/** Consecutive levels that share a unit name. */
export function units(levels: Level[]) {
  const out: { name: string; items: { l: Level; i: number }[] }[] = [];
  levels.forEach((l, i) => {
    const last = out[out.length - 1];
    if (last && last.name === l.unit) last.items.push({ l, i });
    else out.push({ name: l.unit, items: [{ l, i }] });
  });
  return out;
}

export function stats(r: Roadmap) {
  const total = r.levels.length;
  const done = r.levels.filter((l) => l.status === 'done').length;
  const through = r.levels.filter(passed).length;
  return {
    total,
    done,
    pct: total ? Math.round((through / total) * 100) : 0,
    current: r.levels.findIndex((l) => !passed(l)),
  };
}

/** A level is open once every level before it is done or skipped. */
export const isOpen = (r: Roadmap, i: number) => r.levels.slice(0, i).every(passed);

export function totalXp(list: Roadmap[]) {
  let xp = 0;
  for (const r of list) {
    for (const l of r.levels) if (l.status === 'done') xp += l.boss ? XP.boss : XP.level;
    for (const u of units(r.levels))
      if (u.items.length > 1 && u.items.every(({ l }) => l.status === 'done')) xp += XP.unit;
    if (r.levels.length && r.levels.every((l) => l.status === 'done')) xp += XP.roadmap;
  }
  return xp;
}

/** Level 1 needs 100 XP, then each level needs 50 more than the one before. */
export function playerLevel(xp: number) {
  let level = 1;
  let need = 100;
  while (xp >= need) {
    xp -= need;
    level++;
    need = 100 + (level - 1) * 50;
  }
  return { level, into: xp, need };
}

const RANKS = [
  'Explorer',
  'Apprentice',
  'Learner',
  'Builder',
  'Achiever',
  'Expert',
  'Master',
  'Legend',
];
export const rankOf = (level: number) =>
  RANKS[Math.min(RANKS.length - 1, Math.floor((level - 1) / 3))];

const ymd = (t: number) => {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

/** Longest run of days in a row with a level done. */
function bestRun(days: Set<string>) {
  let best = 0;
  for (const d of days) {
    const prev = new Date(`${d}T00:00`);
    prev.setDate(prev.getDate() - 1);
    if (days.has(ymd(prev.getTime()))) continue;
    let run = 0;
    const cur = new Date(`${d}T00:00`);
    while (days.has(ymd(cur.getTime()))) {
      run++;
      cur.setDate(cur.getDate() + 1);
    }
    best = Math.max(best, run);
  }
  return best;
}

export function badges(list: Roadmap[]) {
  const all = list.flatMap((r) => r.levels);
  const done = all.filter((l) => l.status === 'done');
  const run = bestRun(new Set(done.filter((l) => l.doneAt).map((l) => ymd(l.doneAt!))));
  const unitsDone = list
    .flatMap((r) => units(r.levels))
    .filter((u) => u.items.length > 1 && u.items.every(({ l }) => l.status === 'done')).length;
  return [
    { name: 'First step', how: 'Finish your first level', on: done.length >= 1 },
    { name: 'Boss beaten', how: 'Clear a boss level', on: done.some((l) => l.boss) },
    { name: 'Chapter one', how: 'Finish a whole unit', on: unitsDone >= 1 },
    { name: 'On a roll', how: 'Levels on 3 days in a row', on: run >= 3 },
    { name: 'Week strong', how: 'Levels on 7 days in a row', on: run >= 7 },
    { name: 'Half century', how: 'Finish 50 levels', on: done.length >= 50 },
    {
      name: 'Finisher',
      how: 'Complete a whole roadmap',
      on: list.some((r) => r.levels.length > 0 && r.levels.every(passed)),
    },
  ];
}

export const toOutline = (r: Roadmap) =>
  units(r.levels)
    .map(
      (u) =>
        `${u.name}:\n${u.items.map(({ l }) => `- ${l.boss ? '! ' : ''}${l.title}${l.link ? ` ${l.link}` : ''}`).join('\n')}`,
    )
    .join('\n');
