import { FileActions } from '@/components/FileActions';
import { exportGoals } from '@/features/io/pageFiles';
import { useState, type FormEvent } from 'react';
import { Check, ListPlus, Plus } from 'lucide-react';
import { PageHeader } from '@/components/PageHeader';
import { Sheet } from '@/components/Sheet';
import { useTasksStore } from '@/features/tasks/tasksStore';
import { daysBetween, parseYmd, today } from '@/lib/date';
import {
  AREAS,
  areaColor,
  nextStep,
  progressOf,
  stepsFromLines,
  useGoalsStore,
  type Area,
  type Goal,
} from './goalsStore';
import { Empty } from '@/components/Empty';
import { Reorder } from '@/components/Reorder';
import { GoalMap } from './GoalMap';
import './GoalsPage.css';

function dueLabel(due: string | null): string {
  if (!due) return 'No date';
  const left = daysBetween(today(), due);
  const date = parseYmd(due).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  if (left < 0) return `${date} · ${-left} days late`;
  if (left === 0) return `${date} · today`;
  return `${date} · ${left} days left`;
}

export function GoalsPage() {
  const goals = useGoalsStore((s) => s.goals);
  const toggleMilestone = useGoalsStore((s) => s.toggleMilestone);
  const addTask = useTasksStore((s) => s.addTask);

  const [area, setArea] = useState<Area | 'All'>('All');
  const [editing, setEditing] = useState<Goal | null>(null);
  const [creating, setCreating] = useState(false);
  const [notice, setNotice] = useState('');
  const [view, setView] = useState<'list' | 'map'>('list');

  const usedAreas = AREAS.filter((a) => goals.some((g) => g.area === a.name));
  const visible = goals.filter((g) => area === 'All' || g.area === area);
  const active = visible.filter((g) => g.status === 'active');
  const done = visible.filter((g) => g.status === 'done');

  const stepToTask = (g: Goal) => {
    const step = nextStep(g);
    if (!step) return;
    addTask({ title: step.title, due: today(), tag: g.area.toLowerCase() });
    setNotice(`“${step.title}” added to today’s tasks.`);
  };

  return (
    <>
      <PageHeader
        title="Goals"
        subtitle={`${goals.filter((g) => g.status === 'active').length} active · ${goals.filter((g) => g.status === 'done').length} reached`}
        actions={
          <button type="button" className="btn" onClick={() => setCreating(true)}>
            <Plus size={18} aria-hidden /> New
          </button>
        }
      />
      <div className="page-files">
        <FileActions exports={[{ label: 'Goals and milestones (.md)', run: exportGoals }]} />
      </div>

      <div className="segmented goal-view" role="group" aria-label="View">
        <button type="button" aria-pressed={view === 'list'} onClick={() => setView('list')}>
          Goals
        </button>
        <button type="button" aria-pressed={view === 'map'} onClick={() => setView('map')}>
          Map
        </button>
      </div>

      {view === 'map' ? (
        <GoalMap />
      ) : (
        <>
          {usedAreas.length > 1 && (
            <div className="tag-filter" role="group" aria-label="Area">
              {(['All', ...usedAreas.map((a) => a.name)] as const).map((a) => (
                <button
                  key={a}
                  type="button"
                  className="chip"
                  aria-pressed={area === a}
                  onClick={() => setArea(a)}
                >
                  {a}
                </button>
              ))}
            </div>
          )}

          {notice && (
            <p className="goal-notice" role="status">
              {notice}
            </p>
          )}

          {goals.length === 0 && (
            <Empty sticker="mountain">
              What do you want to make happen this year? Add a goal and break it into small steps.
            </Empty>
          )}

          <div className="goal-grid">
            {active.map((g) => {
              const pct = Math.round(progressOf(g) * 100);
              const next = nextStep(g);
              return (
                <article
                  key={g.id}
                  className="goal"
                  style={{ '--area': areaColor(g.area) } as React.CSSProperties}
                >
                  <button type="button" className="goal-head" onClick={() => setEditing(g)}>
                    <span className="goal-area">{g.area}</span>
                    <b>{g.title}</b>
                    {g.why && <span className="goal-why">“{g.why}”</span>}
                  </button>

                  <div
                    className="goal-bar"
                    role="progressbar"
                    aria-label={`${g.title} progress`}
                    aria-valuenow={pct}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <span style={{ width: `${pct}%` }} />
                  </div>
                  <p className="goal-meta">
                    <span>{pct}%</span>
                    <span>{dueLabel(g.due)}</span>
                  </p>

                  {g.milestones.length > 0 && (
                    <Reorder
                      items={g.milestones}
                      className="steps"
                      label={(m) => m.title}
                      onReorder={(milestones) =>
                        useGoalsStore.setState((st) => ({
                          goals: st.goals.map((x) => (x.id === g.id ? { ...x, milestones } : x)),
                        }))
                      }
                    >
                      {(m) => (
                        <button
                          type="button"
                          role="checkbox"
                          aria-checked={m.done}
                          className="step"
                          onClick={() => toggleMilestone(g.id, m.id)}
                        >
                          <span className="step-box">
                            {m.done && <Check size={12} strokeWidth={3} aria-hidden />}
                          </span>
                          {m.title}
                        </button>
                      )}
                    </Reorder>
                  )}

                  {next && (
                    <button
                      type="button"
                      className="link-btn goal-to-task"
                      onClick={() => stepToTask(g)}
                    >
                      <ListPlus size={14} aria-hidden /> Do “{next.title}” today
                    </button>
                  )}
                </article>
              );
            })}
          </div>

          {done.length > 0 && (
            <section className="goals-done">
              <h2>Reached 🎉</h2>
              {done.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  className="past-entry"
                  onClick={() => setEditing(g)}
                >
                  <small>{g.area}</small>
                  <p>{g.title}</p>
                </button>
              ))}
            </section>
          )}
        </>
      )}

      <Sheet
        open={creating || editing !== null}
        title={editing ? 'Edit goal' : 'New goal'}
        onClose={() => {
          setCreating(false);
          setEditing(null);
        }}
      >
        <GoalForm
          key={editing?.id ?? 'new'}
          goal={editing}
          onDone={() => {
            setCreating(false);
            setEditing(null);
          }}
        />
      </Sheet>
    </>
  );
}

function GoalForm({ goal, onDone }: { goal: Goal | null; onDone: () => void }) {
  const { saveGoal, removeGoal } = useGoalsStore.getState();
  const [title, setTitle] = useState(goal?.title ?? '');
  const [why, setWhy] = useState(goal?.why ?? '');
  const [area, setArea] = useState<Area>(goal?.area ?? 'Personal');
  const [due, setDue] = useState(goal?.due ?? '');
  const [status, setStatus] = useState(goal?.status ?? 'active');
  const [steps, setSteps] = useState(goal?.milestones.map((m) => m.title).join('\n') ?? '');

  const save = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    saveGoal({
      id: goal?.id,
      title: title.trim(),
      why: why.trim(),
      area,
      due: due || null,
      status,
      milestones: stepsFromLines(steps.split('\n'), goal?.milestones ?? []),
    });
    onDone();
  };

  return (
    <form onSubmit={save}>
      <label className="field">
        Goal
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Run a 10K, save ₹2 lakh…"
          autoFocus
          required
        />
      </label>
      <label className="field">
        Why it matters
        <input
          value={why}
          onChange={(e) => setWhy(e.target.value)}
          placeholder="Read this when motivation dips"
        />
      </label>
      <div className="field">
        Area
        <div className="tag-filter" role="radiogroup" aria-label="Area">
          {AREAS.map((a) => (
            <button
              key={a.name}
              type="button"
              role="radio"
              aria-checked={area === a.name}
              className="chip area-chip"
              style={{ '--area': a.color } as React.CSSProperties}
              onClick={() => setArea(a.name)}
            >
              {a.name}
            </button>
          ))}
        </div>
      </div>
      <div className="field-row">
        <label className="field">
          Target date
          <input type="date" value={due} onChange={(e) => setDue(e.target.value)} />
        </label>
        <label className="field check-field">
          <input
            type="checkbox"
            checked={status === 'done'}
            onChange={(e) => setStatus(e.target.checked ? 'done' : 'active')}
          />
          Reached it
        </label>
      </div>
      <label className="field">
        Steps, one per line
        <textarea
          rows={6}
          value={steps}
          onChange={(e) => setSteps(e.target.value)}
          placeholder={
            'Save ₹3 lakh for the down payment\nCheck home loan eligibility\nShortlist 5 projects'
          }
        />
      </label>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <button type="submit" className="btn">
          Save
        </button>
        {goal && (
          <button
            type="button"
            className="btn danger"
            onClick={() => {
              removeGoal(goal.id);
              onDone();
            }}
          >
            Delete
          </button>
        )}
      </div>
    </form>
  );
}
