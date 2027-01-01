/*
 * The year plan grid: one big theme in the middle, 8 life areas around it,
 * and 8 small actions for each area (a 9×9 "mandala chart", the Harada method).
 */

export interface GridAction {
  text: string;
  done: boolean;
}

export interface GridArea {
  name: string;
  actions: GridAction[];
}

export interface PlanGrid {
  title: string;
  areas: GridArea[];
}

/** One colour per area, used for the area square, ticks and the wallpaper. */
export const AREA_COLORS = [
  '#7C7CF0',
  '#2BB3AA',
  '#F28A4B',
  '#E8678F',
  '#5B8DEF',
  '#44B77B',
  '#F5B13D',
  '#A070E8',
];

const area = (name: string, actions: string[]): GridArea => ({
  name,
  actions: actions.map((text) => ({ text, done: false })),
});

/** Ready-made ideas, so the grid is never a blank page. Every square can be changed. */
export function starterGrid(year: number): PlanGrid {
  return {
    title: `My ${year} plan`,
    areas: [
      area('Habits', [
        'Read daily',
        'Exercise',
        'Plan ahead',
        'Phone-free walks',
        'Sleep on time',
        'Daily learning',
        'Weekly journal',
        'Monthly review',
      ]),
      area('Goals', [
        'Key project',
        'Daily action',
        'Clear goals',
        'Track progress',
        'Milestones',
        'Stay focused',
        'Finish tasks',
        'Quarterly check',
      ]),
      area('Skills', [
        'New skill',
        'Online course',
        'Daily practice',
        'Real projects',
        'Apply learning',
        'Get feedback',
        'Read more',
        'Stay curious',
      ]),
      area('Less of', [
        'Mindless scrolling',
        'Overthinking',
        'Distractions',
        'Screen time',
        'Saying yes to all',
        'Putting off',
        'People-pleasing',
        'Wasted time',
      ]),
      area('Experiences', [
        'Travel more',
        'Try new things',
        'Live events',
        'Solo trip',
        'Nature walks',
        'New hobby',
        'Make memories',
        'Bucket list',
      ]),
      area('Finances', [
        'Money goals',
        'Emergency fund',
        'More income',
        'Track expenses',
        'Save monthly',
        'Smart spending',
        'Invest regularly',
        'No new debt',
      ]),
      area('People', [
        'Family time',
        'Better friendships',
        'Old connections',
        'Deep talks',
        'Show gratitude',
        'Be present',
        'Healthy boundaries',
        'Quality time',
      ]),
      area('Proud by Dec', [
        'Kept promises',
        'Finished goals',
        'Built habits',
        'Stronger body',
        'Better mindset',
        'More savings',
        'New skills',
        'Grew as a person',
      ]),
    ],
  };
}

/** Eight empty areas around one big goal, the way Shohei Ohtani planned his career at 16. */
export function blankGrid(year: number): PlanGrid {
  return {
    title: `My ${year} goal`,
    areas: Array.from({ length: 8 }, (_, i) =>
      area(
        `Area ${i + 1}`,
        Array.from({ length: 8 }, () => ''),
      ),
    ),
  };
}

/**
 * Where each square sits in the 9×9 picture. The middle 3×3 block is the title;
 * each other block holds one area: its name in the middle, its 8 actions around it.
 * Returns the area index for a block (0–8), or -1 for the middle block.
 */
export const areaAtBlock = (block: number) => (block === 4 ? -1 : block < 4 ? block : block - 1);

/** The action index for a cell inside a block (0–8), or -1 for the middle cell. */
export const actionAtCell = (cell: number) => (cell === 4 ? -1 : cell < 4 ? cell : cell - 1);

export const doneIn = (a: GridArea) => a.actions.filter((x) => x.text.trim() && x.done).length;
export const plannedIn = (a: GridArea) => a.actions.filter((x) => x.text.trim()).length;

/** A complete area: every planned square in it is done. */
export const areaComplete = (a: GridArea) => plannedIn(a) > 0 && doneIn(a) === plannedIn(a);

export function gridTotals(grid: PlanGrid) {
  const done = grid.areas.reduce((n, a) => n + doneIn(a), 0);
  const planned = grid.areas.reduce((n, a) => n + plannedIn(a), 0);
  return { done, planned, areasDone: grid.areas.filter(areaComplete).length };
}

/** A new grid with one change to one action. */
export function changeAction(
  grid: PlanGrid,
  areaIndex: number,
  actionIndex: number,
  change: Partial<GridAction>,
): PlanGrid {
  return {
    ...grid,
    areas: grid.areas.map((a, i) =>
      i !== areaIndex
        ? a
        : {
            ...a,
            actions: a.actions.map((x, j) => (j === actionIndex ? { ...x, ...change } : x)),
          },
    ),
  };
}

export function renameArea(grid: PlanGrid, areaIndex: number, name: string): PlanGrid {
  return { ...grid, areas: grid.areas.map((a, i) => (i === areaIndex ? { ...a, name } : a)) };
}
