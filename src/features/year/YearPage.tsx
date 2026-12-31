import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Card } from '@/components/Card';
import { PageHeader } from '@/components/PageHeader';
import { today } from '@/lib/date';
import { useStoreReady } from '@/lib/storage/createCollection';
import { MOODS, useDiaryStore } from '@/features/diary/diaryStore';
import { useTasksStore } from '@/features/tasks/tasksStore';
import {
  bingoLines,
  dumpLines,
  emptyYear,
  LIFE_AREAS,
  monthsOf,
  RESET_PROMPTS,
  useYearStore,
} from './yearStore';
import { Countdowns, TimeCapsule } from '@/features/moments/Moments';
import { PlanGridView } from './PlanGridView';
import './YearPage.css';

const TABS = [
  'Plan grid',
  'Pixels',
  'Reset',
  'Bingo',
  'Countdowns',
  'Time capsule',
  'Life wheel',
  'Brain dump',
] as const;
const MONTHS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];

/** Year-level pages people love on Instagram: the plan grid, Year in Pixels, a new-year reset, bingo, life wheel and a brain dump. */
export function YearPage() {
  const ready = useStoreReady(useYearStore);
  const now = new Date();
  // In December the reset, bingo and wheel are for the coming year.
  const [year, setYear] = useState(
    now.getMonth() === 11 ? now.getFullYear() + 1 : now.getFullYear(),
  );
  const [tab, setTab] = useState<(typeof TABS)[number]>('Plan grid');
  if (!ready) return null;

  return (
    <>
      <PageHeader
        title="My year"
        subtitle="See the whole year at once"
        actions={
          <div className="year-switch">
            <button
              type="button"
              className="icon-btn"
              aria-label="Previous year"
              onClick={() => setYear(year - 1)}
            >
              <ChevronLeft size={18} />
            </button>
            <b>{year}</b>
            <button
              type="button"
              className="icon-btn"
              aria-label="Next year"
              onClick={() => setYear(year + 1)}
            >
              <ChevronRight size={18} />
            </button>
          </div>
        }
      />
      <div className="tag-filter" role="tablist" aria-label="Sections">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={tab === t}
            aria-pressed={tab === t}
            className="chip"
            onClick={() => setTab(t)}
          >
            {t}
          </button>
        ))}
      </div>
      {tab === 'Plan grid' && <PlanGridView year={year} />}
      {tab === 'Pixels' && <Pixels year={year} />}
      {tab === 'Reset' && <Reset year={year} />}
      {tab === 'Bingo' && <Bingo year={year} />}
      {tab === 'Countdowns' && <Countdowns />}
      {tab === 'Time capsule' && <TimeCapsule />}
      {tab === 'Life wheel' && <Wheel year={year} />}
      {tab === 'Brain dump' && <BrainDump />}
    </>
  );
}

function Pixels({ year }: { year: number }) {
  const entries = useDiaryStore((s) => s.entries);
  const now = today();
  const months = monthsOf(year);
  const logged = months.flat().filter((d) => entries[d]?.mood).length;

  return (
    <Card title={`${year} in pixels`}>
      <p className="settings-note">
        Each square is a day, coloured by the mood you pick in your diary. {logged} days so far.
      </p>
      <div
        className="pixels"
        role="img"
        aria-label={`Mood for each day of ${year}, ${logged} days logged`}
      >
        <span />
        {MONTHS.map((m, i) => (
          <span key={i} className="pixel-head">
            {m}
          </span>
        ))}
        {Array.from({ length: 31 }, (_, d) => (
          <div key={d} className="pixel-row">
            <span className="pixel-day">{d + 1}</span>
            {months.map((days, m) => {
              const day = days[d];
              const mood = day ? entries[day]?.mood : null;
              return (
                <span
                  key={m}
                  className={`pixel${day ? '' : ' none'}${day === now ? ' now' : ''}`}
                  data-mood={mood ?? undefined}
                  title={day ? `${day}${mood ? ` · ${MOODS[mood - 1].label}` : ''}` : undefined}
                />
              );
            })}
          </div>
        ))}
      </div>
      <div className="pixel-key">
        {MOODS.map((m) => (
          <span key={m.value}>
            <i className="pixel" data-mood={m.value} /> {m.emoji} {m.label}
          </span>
        ))}
      </div>
    </Card>
  );
}

function Reset({ year }: { year: number }) {
  const plan = useYearStore((s) => s.years[year]) ?? emptyYear();
  const updateYear = useYearStore((s) => s.updateYear);
  const answered = Object.values(plan.answers).filter((a) => a.trim()).length;

  return (
    <>
      <Card title={`Word of ${year}`}>
        <input
          className="year-word"
          value={plan.word}
          maxLength={24}
          placeholder="Calm, Brave, Build…"
          aria-label="Word of the year"
          onChange={(e) => updateYear(year, { word: e.target.value })}
        />
        <p className="settings-note">One word to come back to when you’re unsure what to do.</p>
      </Card>
      {[true, false].map((back) => (
        <Card
          key={String(back)}
          title={back ? `Looking back at ${year - 1}` : `Looking ahead to ${year}`}
        >
          {RESET_PROMPTS.map((p, i) =>
            p.back === back ? (
              <label key={i} className="field">
                <span>{p.q}</span>
                <textarea
                  rows={2}
                  value={plan.answers[i] ?? ''}
                  onChange={(e) =>
                    updateYear(year, { answers: { ...plan.answers, [i]: e.target.value } })
                  }
                />
              </label>
            ) : null,
          )}
        </Card>
      ))}
      <p className="settings-note year-progress">
        {answered} of {RESET_PROMPTS.length} answered. Saved as you type, only on this device.
      </p>
    </>
  );
}

function Bingo({ year }: { year: number }) {
  const plan = useYearStore((s) => s.years[year]) ?? emptyYear();
  const updateYear = useYearStore((s) => s.updateYear);
  const [editing, setEditing] = useState(false);
  const lines = bingoLines(plan.bingo);
  const setCell = (i: number, change: Partial<(typeof plan.bingo)[number]>) =>
    updateYear(year, { bingo: plan.bingo.map((c, j) => (j === i ? { ...c, ...change } : c)) });

  return (
    <Card title={`${year} bingo`}>
      <p className="settings-note">
        {lines ? `${lines} bingo line${lines > 1 ? 's' : ''}! ` : ''}
        {plan.bingo.filter((c) => c.done).length} of 25 done.{' '}
        {editing ? 'Type your own ideas.' : 'Tap a square when you do it.'}
      </p>
      <div className="bingo">
        {plan.bingo.map((c, i) =>
          editing ? (
            <textarea
              key={i}
              className="bingo-cell"
              value={c.text}
              maxLength={40}
              aria-label={`Square ${i + 1}`}
              onChange={(e) => setCell(i, { text: e.target.value })}
            />
          ) : (
            <button
              key={i}
              type="button"
              className="bingo-cell"
              aria-pressed={c.done}
              onClick={() => setCell(i, { done: !c.done })}
            >
              {c.text || '…'}
            </button>
          ),
        )}
      </div>
      <button type="button" className="btn ghost" onClick={() => setEditing(!editing)}>
        {editing ? 'Done editing' : 'Edit squares'}
      </button>
    </Card>
  );
}

function Wheel({ year }: { year: number }) {
  const plan = useYearStore((s) => s.years[year]) ?? emptyYear();
  const updateYear = useYearStore((s) => s.updateYear);
  const score = (a: string) => plan.wheel[a] ?? 5;
  const point = (i: number, r: number) => {
    const a = (i / LIFE_AREAS.length) * Math.PI * 2 - Math.PI / 2;
    return `${100 + Math.cos(a) * r},${100 + Math.sin(a) * r}`;
  };
  const lowest = [...LIFE_AREAS].sort((a, b) => score(a) - score(b))[0];

  return (
    <Card title="Life wheel">
      <p className="settings-note">
        Score each part of life from 1 to 10. Small gains in the lowest area change the most.
      </p>
      <svg viewBox="-20 -10 240 220" className="wheel" role="img" aria-label="Life wheel">
        {[2, 4, 6, 8, 10].map((r) => (
          <polygon
            key={r}
            className="wheel-ring"
            points={LIFE_AREAS.map((_, i) => point(i, r * 8)).join(' ')}
          />
        ))}
        <polygon
          className="wheel-shape"
          points={LIFE_AREAS.map((a, i) => point(i, score(a) * 8)).join(' ')}
        />
        {LIFE_AREAS.map((a, i) => {
          const [x, y] = point(i, 96).split(',').map(Number);
          return (
            <text key={a} x={x} y={y + 4} textAnchor="middle" className="wheel-label">
              {a}
            </text>
          );
        })}
      </svg>
      <div className="wheel-sliders">
        {LIFE_AREAS.map((a) => (
          <label key={a}>
            <span>{a}</span>
            <input
              type="range"
              min={1}
              max={10}
              value={score(a)}
              onChange={(e) =>
                updateYear(year, { wheel: { ...plan.wheel, [a]: Number(e.target.value) } })
              }
            />
            <b>{score(a)}</b>
          </label>
        ))}
      </div>
      <p className="settings-note">
        Focus area: <b>{lowest}</b>. Add a goal or habit for it.
      </p>
    </Card>
  );
}

function BrainDump() {
  const text = useYearStore((s) => s.brainDump);
  const setBrainDump = useYearStore((s) => s.setBrainDump);
  const [made, setMade] = useState(0);
  const lines = dumpLines(text);
  const toTasks = () => {
    const { addTask } = useTasksStore.getState();
    lines.forEach((title) => addTask({ title }));
    setMade(lines.length);
    setBrainDump('');
  };

  return (
    <Card title="Brain dump">
      <p className="settings-note">
        Empty your head. One thought per line. Then turn them into tasks, or just let them go.
      </p>
      <textarea
        className="brain-dump"
        rows={10}
        value={text}
        placeholder={'Book dentist\nIdea for a reel\nPay electricity bill'}
        aria-label="Brain dump"
        onChange={(e) => {
          setBrainDump(e.target.value);
          setMade(0);
        }}
      />
      <div className="row">
        <button type="button" className="btn" disabled={!lines.length} onClick={toTasks}>
          Make {lines.length || ''} task{lines.length === 1 ? '' : 's'}
        </button>
        <button
          type="button"
          className="btn ghost"
          disabled={!text}
          onClick={() => setBrainDump('')}
        >
          Clear
        </button>
      </div>
      {made > 0 && <p role="status">Added {made} to your To-do list.</p>}
    </Card>
  );
}
