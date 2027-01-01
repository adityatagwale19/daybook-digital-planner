import { describe, expect, it } from 'vitest';
import {
  badges,
  isOpen,
  parseOutline,
  playerLevel,
  stats,
  totalXp,
  units,
  type Roadmap,
} from './roadmaps';
import { TEMPLATES } from './templates';

const road = (outline: string): Roadmap => ({
  id: 'r',
  title: 'T',
  color: '#000',
  levels: parseOutline(outline),
  created: 0,
});

describe('roadmaps', () => {
  it('reads units, levels, boss levels, links and notes from an outline', () => {
    const lv = parseOutline(
      'Basics:\n- Arrays\n  - practice 5 problems\n- ! Test https://x.dev\nMore:\n- Trees',
    );
    expect(lv.map((l) => [l.unit, l.title, l.boss])).toEqual([
      ['Basics', 'Arrays', false],
      ['Basics', 'Test', true],
      ['More', 'Trees', false],
    ]);
    expect(lv[0].notes).toBe('practice 5 problems');
    expect(lv[1].link).toBe('https://x.dev');
    expect(units(lv).map((u) => u.name)).toEqual(['Basics', 'More']);
  });

  it('opens levels in order and counts XP', () => {
    const r = road('A:\n- One\n- ! Two');
    expect(isOpen(r, 1)).toBe(false);
    r.levels[0].status = 'done';
    expect(isOpen(r, 1)).toBe(true);
    r.levels[1].status = 'done';
    // 10 + 50 boss + 25 unit + 100 finished
    expect(totalXp([r])).toBe(185);
    expect(stats(r).pct).toBe(100);
    expect(playerLevel(185)).toEqual({ level: 2, into: 85, need: 150 });
    expect(badges([r]).find((b) => b.name === 'Finisher')?.on).toBe(true);
  });

  it('every template has levels', () => {
    for (const t of TEMPLATES) expect(parseOutline(t.outline).length).toBeGreaterThan(5);
  });
});

import { readRoadmaps, roadmapMarkdown } from './roadmapFiles';

describe('roadmap files', () => {
  it('exports Markdown and reads it back with progress', () => {
    const r = road('Basics:\n- Arrays\n- ! Test');
    r.title = 'DSA';
    r.levels[0].status = 'done';
    const md = roadmapMarkdown(r);
    expect(md).toContain('# DSA');
    expect(md).toContain('## Basics');
    expect(md).toContain('- [x] Arrays');
    const [back] = readRoadmaps(md, 'x.md');
    expect(back.title).toBe('DSA');
    expect(back.levels.map((l) => [l.title, l.status, l.boss])).toEqual([
      ['Arrays', 'done', false],
      ['Test', 'todo', true],
    ]);
  });

  it('reads a JSON export', () => {
    const r = road('A:\n- One');
    const [back] = readRoadmaps(JSON.stringify({ roadmaps: [r] }), 'r.json');
    expect(back.levels[0].title).toBe('One');
  });
});
