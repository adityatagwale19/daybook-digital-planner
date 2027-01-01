import { useEffect, useRef, useState } from 'react';
import { Check, ImageDown, ListPlus, Repeat, RotateCcw, Smartphone, X } from 'lucide-react';
import { Card } from '@/components/Card';
import { today } from '@/lib/date';
import { burst, burstFrom } from '@/features/celebrate/confetti';
import { useHabitsStore } from '@/features/habits/habitsStore';
import { useTasksStore } from '@/features/tasks/tasksStore';
import { emptyYear, useYearStore } from './yearStore';
import {
  actionAtCell,
  AREA_COLORS,
  areaAtBlock,
  areaComplete,
  blankGrid,
  changeAction,
  doneIn,
  gridTotals,
  plannedIn,
  renameArea,
  starterGrid,
  type PlanGrid,
} from './planGrid';
import { shareWallpaper, type WallpaperShape } from './gridWallpaper';
import './PlanGridView.css';

const color = (i: number) => AREA_COLORS[i % AREA_COLORS.length];

/** The whole year on one page: a theme, 8 areas and 64 small actions you tick off. */
export function PlanGridView({ year }: { year: number }) {
  const plan = useYearStore((s) => s.years[year]) ?? emptyYear();
  const updateYear = useYearStore((s) => s.updateYear);
  const grid = plan.grid;
  const setGrid = (g: PlanGrid | undefined) => updateYear(year, { grid: g });

  if (!grid) return <StartGrid year={year} onStart={setGrid} />;
  return <Grid year={year} grid={grid} setGrid={setGrid} />;
}

function StartGrid({ year, onStart }: { year: number; onStart: (g: PlanGrid) => void }) {
  return (
    <Card title={`Plan ${year} on one page`}>
      <p className="settings-note">
        One theme in the middle, 8 parts of life around it, and 8 small actions for each. Tick
        squares off through the year and watch the grid fill with colour. Shohei Ohtani planned his
        career this way at 16.
      </p>
      <div className="grid-start">
        <button type="button" className="btn" onClick={() => onStart(starterGrid(year))}>
          Start with ideas
        </button>
        <button type="button" className="btn ghost" onClick={() => onStart(blankGrid(year))}>
          Start blank
        </button>
      </div>
    </Card>
  );
}

function Grid({
  year,
  grid,
  setGrid,
}: {
  year: number;
  grid: PlanGrid;
  setGrid: (g: PlanGrid | undefined) => void;
}) {
  const [open, setOpen] = useState<number | null>(null);
  const [picked, setPicked] = useState(0);
  const [notice, setNotice] = useState('');
  const [resetting, setResetting] = useState(false);
  const focusRef = useRef<HTMLDivElement>(null);
  const addHabit = useHabitsStore((s) => s.addHabit);
  const addTask = useTasksStore((s) => s.addTask);
  const { done, planned, areasDone } = gridTotals(grid);

  useEffect(() => {
    if (open !== null) focusRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [open]);

  const openArea = (ai: number, xi: number) => {
    setOpen(ai);
    setPicked(Math.max(0, xi));
    setNotice('');
  };

  const toggle = (ai: number, xi: number, el: Element | null) => {
    const action = grid.areas[ai].actions[xi];
    if (!action.text.trim()) return;
    const next = changeAction(grid, ai, xi, { done: !action.done });
    setGrid(next);
    if (action.done) return;
    // Celebrate: a small burst for a square, a big one for a whole area or the whole grid
    const before = gridTotals(grid);
    const after = gridTotals(next);
    if (after.done === after.planned) {
      burst(innerWidth / 2, innerHeight / 3, { count: 80, spread: 2.4 });
      setNotice(`Every square done. What a year! 🎉`);
    } else if (after.areasDone > before.areasDone) {
      burstFrom(el, { count: 50, spread: 1.8 });
      setNotice(`${grid.areas[ai].name} is complete!`);
    } else burstFrom(el, { count: 16, spread: 0.7 });
  };

  const area = open !== null ? grid.areas[open] : null;
  const action = area?.actions[picked];

  return (
    <>
      <div className="grid-summary">
        <div>
          <b>
            {done} of {planned}
          </b>{' '}
          squares done{areasDone ? ` · ${areasDone} area${areasDone > 1 ? 's' : ''} complete` : ''}
        </div>
        <div className="goal-bar" aria-hidden>
          <i style={{ width: `${planned ? (done / planned) * 100 : 0}%` }} />
        </div>
      </div>

      <div className="mgrid" role="grid" aria-label={grid.title}>
        {Array.from({ length: 9 }, (_, b) => {
          const ai = areaAtBlock(b);
          if (ai === -1) {
            return (
              <div key={b} className="mblock mcenter">
                <textarea
                  className="mtitle"
                  rows={2}
                  value={grid.title}
                  maxLength={28}
                  aria-label="Plan name"
                  onChange={(e) => setGrid({ ...grid, title: e.target.value.replace(/\n/g, ' ') })}
                />
                <span className="mcount">
                  {done}/{planned}
                </span>
              </div>
            );
          }
          const a = grid.areas[ai];
          return (
            <div
              key={b}
              className={`mblock${open === ai ? ' open' : ''}${areaComplete(a) ? ' complete' : ''}`}
              style={{ '--area': color(ai) } as React.CSSProperties}
            >
              {Array.from({ length: 9 }, (_, c) => {
                const xi = actionAtCell(c);
                if (xi === -1) {
                  return (
                    <button
                      key={c}
                      type="button"
                      className={`mcell marea${a.name.length > 9 ? ' long' : ''}`}
                      onClick={() => openArea(ai, 0)}
                      style={
                        {
                          '--fill': `${plannedIn(a) ? (doneIn(a) / plannedIn(a)) * 100 : 0}%`,
                        } as React.CSSProperties
                      }
                    >
                      <span>
                        {areaComplete(a) ? '★ ' : ''}
                        {a.name}
                      </span>
                    </button>
                  );
                }
                const x = a.actions[xi];
                return (
                  <button
                    key={c}
                    type="button"
                    className="mcell"
                    aria-pressed={x.done}
                    onClick={() => openArea(ai, xi)}
                  >
                    {x.text || <i className="mempty">+</i>}
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>

      {area && open !== null && (
        <div ref={focusRef}>
          <Card>
            <div className="mfocus-head" style={{ '--area': color(open) } as React.CSSProperties}>
              <input
                className="mfocus-name"
                value={area.name}
                maxLength={20}
                aria-label="Area name"
                onChange={(e) => setGrid(renameArea(grid, open, e.target.value))}
              />
              <span className="chip">
                {doneIn(area)} of {plannedIn(area)}
              </span>
              <button
                type="button"
                className="icon-btn"
                aria-label="Close area"
                onClick={() => setOpen(null)}
              >
                <X size={18} />
              </button>
            </div>
            <div className="mfocus" style={{ '--area': color(open) } as React.CSSProperties}>
              {area.actions.map((x, xi) => (
                <button
                  key={xi}
                  type="button"
                  className={`mfcell${picked === xi ? ' picked' : ''}`}
                  aria-pressed={x.done}
                  onClick={(e) => {
                    if (picked === xi) toggle(open, xi, e.currentTarget);
                    else setPicked(xi);
                  }}
                >
                  {x.done && <Check size={14} className="mfcheck" aria-hidden />}
                  {x.text || <i className="mempty">Add</i>}
                </button>
              ))}
            </div>
            <p className="settings-note">Tap a square to pick it, tap again to mark it done.</p>
            {action && (
              <div className="mfocus-edit">
                <input
                  value={action.text}
                  maxLength={40}
                  placeholder="A small action, e.g. Read 10 pages"
                  aria-label="Square text"
                  onChange={(e) =>
                    setGrid(changeAction(grid, open, picked, { text: e.target.value }))
                  }
                />
                <div className="mfocus-actions">
                  <button
                    type="button"
                    className="btn"
                    disabled={!action.text.trim()}
                    onClick={(e) => toggle(open, picked, e.currentTarget)}
                  >
                    <Check size={16} /> {action.done ? 'Not done yet' : 'Mark done'}
                  </button>
                  <button
                    type="button"
                    className="btn ghost"
                    disabled={!action.text.trim()}
                    onClick={() => {
                      addHabit({ name: action.text.trim() });
                      setNotice(`“${action.text.trim()}” is now a daily habit.`);
                    }}
                  >
                    <Repeat size={16} /> Make it a habit
                  </button>
                  <button
                    type="button"
                    className="btn ghost"
                    disabled={!action.text.trim()}
                    onClick={() => {
                      addTask({
                        title: action.text.trim(),
                        due: today(),
                        tag: area.name.toLowerCase(),
                      });
                      setNotice(`“${action.text.trim()}” added to today’s tasks.`);
                    }}
                  >
                    <ListPlus size={16} /> Add to today
                  </button>
                </div>
              </div>
            )}
          </Card>
        </div>
      )}

      {notice && (
        <p className="grid-notice" role="status">
          {notice}
        </p>
      )}

      <Card title="Keep it in front of you">
        <p className="settings-note">
          Save your grid as a lock-screen wallpaper so you see it every morning, or as a square post
          to share. Done squares show in colour.
        </p>
        <div className="grid-start">
          {(['phone', 'post'] as WallpaperShape[]).map((shape) => (
            <button
              key={shape}
              type="button"
              className="btn ghost"
              onClick={() =>
                shareWallpaper(grid, shape, document.documentElement.classList.contains('dark'))
              }
            >
              {shape === 'phone' ? <Smartphone size={16} /> : <ImageDown size={16} />}
              {shape === 'phone' ? 'Phone wallpaper' : 'Instagram post'}
            </button>
          ))}
          <button
            type="button"
            className="btn ghost"
            onClick={() => {
              if (!resetting) return setResetting(true);
              setGrid(undefined);
              setOpen(null);
            }}
            onBlur={() => setResetting(false)}
          >
            <RotateCcw size={16} /> {resetting ? `Tap again to clear ${year}` : 'Start over'}
          </button>
        </div>
      </Card>
    </>
  );
}
