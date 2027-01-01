import { saveText, stamp } from '@/lib/files/files';
import { COLORS, parseOutline, toOutline, useRoadmaps, type Roadmap } from './roadmaps';

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'roadmap';

/** A roadmap as Markdown: "# Title", units as "## Unit", boss levels start with "!". Done levels are ticked. */
export const roadmapMarkdown = (r: Roadmap) =>
  `# ${r.title}\n\n` +
  toOutline(r)
    .split('\n')
    .map((l) => (l.startsWith('- ') ? l : `## ${l.replace(/:$/, '')}`))
    .join('\n')
    .replace(/^- (! )?(.*)$/gm, (_line, boss: string | undefined, rest: string) => {
      const lv = r.levels.find((x) => rest.startsWith(x.title));
      return `- [${lv?.status === 'done' ? 'x' : ' '}] ${boss ?? ''}${rest}`;
    });

export const exportMarkdown = (r: Roadmap) =>
  saveText(`${slug(r.title)}.md`, roadmapMarkdown(r), 'text/markdown');
export const exportJson = (list: Roadmap[], name: string) =>
  saveText(
    `${name}-${stamp()}.json`,
    JSON.stringify({ daybook: 'roadmaps', version: 1, roadmaps: list }, null, 2),
    'application/json',
  );

/** Reads roadmaps from a Daycraft JSON export, or one roadmap from a Markdown or text outline. */
export function readRoadmaps(text: string, fileName: string): Omit<Roadmap, 'id'>[] {
  const t = text.trim();
  if (t.startsWith('{') || t.startsWith('[')) {
    const j = JSON.parse(t) as { roadmaps?: Roadmap[] } | Roadmap | Roadmap[];
    const list = Array.isArray(j) ? j : 'roadmaps' in j && j.roadmaps ? j.roadmaps : [j as Roadmap];
    return list
      .filter((r) => r && typeof r.title === 'string' && Array.isArray(r.levels))
      .map((r) => ({
        title: r.title,
        color: r.color || COLORS[0],
        created: Date.now(),
        levels: parseOutline(toOutline(r)).map((l, i) => ({
          ...l,
          status: r.levels[i]?.status ?? 'todo',
          doneAt: r.levels[i]?.doneAt ?? null,
          notes: r.levels[i]?.notes ?? l.notes,
        })),
      }));
  }
  const heading = t.match(/^#\s+(.+)$/m);
  const title = heading?.[1].trim() ?? fileName.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ');
  const body = heading ? t.replace(heading[0], '') : t;
  const levels = parseOutline(body);
  return levels.length ? [{ title, color: COLORS[1], created: Date.now(), levels }] : [];
}

export function importRoadmaps(text: string, fileName: string) {
  const list = readRoadmaps(text, fileName);
  if (!list.length) return 'No levels found. Use lines like “- Learn arrays” under a “Unit:” line.';
  const { save } = useRoadmaps.getState();
  for (const r of list) save(r);
  const levels = list.reduce((n, r) => n + r.levels.length, 0);
  return `Added ${list.length === 1 ? `“${list[0].title}”` : `${list.length} roadmaps`} with ${levels} levels.`;
}
