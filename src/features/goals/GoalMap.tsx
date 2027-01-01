import { useState } from 'react';
import { Check, Flag, Trophy } from 'lucide-react';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { Card } from '@/components/Card';
import { burstFrom } from '@/features/celebrate/confetti';
import { idbStorage } from '@/lib/storage/idbStorage';
import { areaColor, progressOf, useGoalsStore } from './goalsStore';

/*
 * The goal map: a ladder from your 3-year vision down to today, so every day connects to
 * the big picture, and a winding road for each goal where every step is a stop on the way.
 */

const RUNGS = [
  { id: 'vision', label: 'In 3 years', hint: 'Who and where do you want to be?' },
  { id: 'year', label: 'This year', hint: 'The one big result for the year' },
  { id: 'quarter', label: 'This quarter', hint: 'What moves the year goal forward?' },
  { id: 'month', label: 'This month', hint: 'A result you can finish in 30 days' },
  { id: 'week', label: 'This week', hint: 'Three things that make the month happen' },
  { id: 'today', label: 'Today', hint: 'The one thing to do today' },
] as const;

type RungId = (typeof RUNGS)[number]['id'];

interface LadderState {
  lines: Partial<Record<RungId, string>>;
  setLine: (id: RungId, text: string) => void;
}

const useLadder = create<LadderState>()(
  persist(
    (set) => ({
      lines: {},
      setLine: (id, text) => set((s) => ({ lines: { ...s.lines, [id]: text } })),
    }),
    { name: 'daybook.goalmap', version: 1, storage: createJSONStorage(() => idbStorage) },
  ),
);

export function GoalMap() {
  const goals = useGoalsStore((s) => s.goals);
  const [pick, setPick] = useState<string | null>(null);
  const goal =
    goals.find((g) => g.id === pick) ?? goals.find((g) => g.status === 'active') ?? goals[0];

  return (
    <>
      <Ladder />
      {goal && (
        <Card title="The road to your goal">
          {goals.length > 1 && (
            <div className="tag-filter">
              {goals.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  className="chip"
                  aria-pressed={g.id === goal.id}
                  onClick={() => setPick(g.id)}
                >
                  {g.title}
                </button>
              ))}
            </div>
          )}
          <Road goalId={goal.id} />
        </Card>
      )}
    </>
  );
}

function Ladder() {
  const { lines, setLine } = useLadder();
  return (
    <Card title="The big picture">
      <p className="settings-note">
        Each line should serve the one above it. Fill it from the top.
      </p>
      <ol className="ladder">
        {RUNGS.map((r, i) => (
          <li key={r.id} style={{ '--i': i } as React.CSSProperties}>
            <span className="ladder-label">{r.label}</span>
            <input
              value={lines[r.id] ?? ''}
              maxLength={90}
              placeholder={r.hint}
              aria-label={r.label}
              onChange={(e) => setLine(r.id, e.target.value)}
            />
          </li>
        ))}
      </ol>
    </Card>
  );
}

/** Columns the stops sit in as the road winds: centre, right, centre, left… */
const LANES = [50, 78, 50, 22];
const ROW = 92;

function Road({ goalId }: { goalId: string }) {
  const goal = useGoalsStore((s) => s.goals.find((g) => g.id === goalId))!;
  const toggle = useGoalsStore((s) => s.toggleMilestone);
  const steps = goal.milestones;
  const current = steps.findIndex((m) => !m.done);
  const stops = steps.length + 1; // plus the finish
  const height = stops * ROW + 40;
  const x = (i: number) => LANES[i % LANES.length];
  const y = (i: number) => height - 50 - i * ROW;

  // A smooth curve through every stop, from the start at the bottom to the finish at the top
  let d = `M ${x(0)} ${y(0)}`;
  for (let i = 1; i < stops; i++) {
    const my = (y(i - 1) + y(i)) / 2;
    d += ` C ${x(i - 1)} ${my}, ${x(i)} ${my}, ${x(i)} ${y(i)}`;
  }
  const pct = Math.round(progressOf(goal) * 100);

  if (steps.length === 0)
    return (
      <p className="settings-note">
        Add steps to this goal to see its road. Each step becomes a stop.
      </p>
    );

  return (
    <div className="road" style={{ height, '--area': areaColor(goal.area) } as React.CSSProperties}>
      <svg viewBox={`0 0 100 ${height}`} preserveAspectRatio="none" aria-hidden>
        <path d={d} className="road-base" vectorEffect="non-scaling-stroke" />
        <path d={d} className="road-dash" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="road-finish" style={{ left: `${x(steps.length)}%`, top: y(steps.length) }}>
        <span className={`road-stop finish${goal.status === 'done' || pct === 100 ? ' done' : ''}`}>
          <Trophy size={22} />
        </span>
        <b>{goal.title}</b>
        <small className="hand">{pct}% of the way</small>
      </div>
      {steps.map((m, i) => (
        <div key={m.id} className="road-point" style={{ left: `${x(i)}%`, top: y(i) }}>
          <button
            type="button"
            className={`road-stop${m.done ? ' done' : ''}${i === current ? ' here' : ''}${i > current && current !== -1 ? ' later' : ''}`}
            aria-pressed={m.done}
            aria-label={`${m.title}${m.done ? ', done' : ''}`}
            onClick={(e) => {
              toggle(goal.id, m.id);
              if (!m.done) burstFrom(e.currentTarget, { count: 24 });
            }}
          >
            {m.done ? <Check size={18} /> : i === current ? <Flag size={16} /> : i + 1}
          </button>
          <span className="road-label">
            {i === current && <em className="hand">You are here</em>}
            {m.title}
          </span>
        </div>
      ))}
    </div>
  );
}
