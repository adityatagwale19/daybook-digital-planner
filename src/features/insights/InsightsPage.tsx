import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp } from 'lucide-react';
import { Card } from '@/components/Card';
import { PageHeader } from '@/components/PageHeader';
import { useDiaryStore } from '@/features/diary/diaryStore';
import { useFitness } from '@/features/fitness/fitnessStore';
import { useFocusStore } from '@/features/focus/focusStore';
import { useHabitsStore } from '@/features/habits/habitsStore';
import { completionRate, isDone, isPlanned } from '@/features/habits/streaks';
import { useMoneyStore } from '@/features/money/moneyStore';
import { useTasksStore } from '@/features/tasks/tasksStore';
import { useWellbeing } from '@/features/wellbeing/wellbeingStore';
import { addDays, today } from '@/lib/date';
import { inr } from '@/lib/money';
import { byWeekday, factors, focusHours, weekCompare, type InsightData } from './insights';
import './InsightsPage.css';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const MOOD_WORDS = ['', 'low', 'okay', 'good', 'great'];
const hourLabel = (h: number) => `${h % 12 || 12}${h < 12 ? 'a' : 'p'}`;
const ymdOf = (t: number) => {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

/** Everything Insights needs, gathered from the other pages' data. Nothing leaves the device. */
function useInsightData(): InsightData {
  const entries = useDiaryStore((s) => s.entries);
  const wb = useWellbeing((s) => s.days);
  const workouts = useFitness((s) => s.workouts);
  const sessions = useFocusStore((s) => s.sessions);
  const habits = useHabitsStore((s) => s.habits);
  const log = useHabitsStore((s) => s.log);
  const tx = useMoneyStore((s) => s.transactions);
  const tasks = useTasksStore((s) => s.tasks);

  return useMemo(() => {
    const day = today();
    const mood: Record<string, number> = {};
    const diaryDays = new Set<string>();
    for (const [d, e] of Object.entries(entries)) {
      if (e.mood) mood[d] = e.mood;
      if (e.text.trim()) diaryDays.add(d);
    }
    const energy: Record<string, number> = {};
    const sleep: Record<string, number> = {};
    const water: Record<string, number> = {};
    for (const [d, l] of Object.entries(wb)) {
      if (l.energy != null) energy[d] = l.energy;
      if (l.sleep != null) sleep[d] = l.sleep;
      if (l.water) water[d] = l.water;
    }
    const focusByDay: Record<string, number> = {};
    for (const s of sessions) focusByDay[s.day] = (focusByDay[s.day] ?? 0) + s.minutes;
    const habitsByDay: InsightData['habitsByDay'] = {};
    const active = habits.filter((h) => !h.archived);
    for (let i = 0; i < 90; i++) {
      const d = addDays(day, -i);
      const planned = active.filter((h) => h.created <= d && isPlanned(h, d));
      if (planned.length)
        habitsByDay[d] = {
          planned: planned.length,
          done: planned.filter((h) => isDone(log, h, d)).length,
        };
    }
    const spendByDay: Record<string, number> = {};
    for (const t of tx)
      if (t.type === 'exp') spendByDay[t.date] = (spendByDay[t.date] ?? 0) + t.amount;
    const tasksDoneByDay: Record<string, number> = {};
    for (const t of tasks)
      if (t.done && t.doneAt)
        tasksDoneByDay[ymdOf(t.doneAt)] = (tasksDoneByDay[ymdOf(t.doneAt)] ?? 0) + 1;
    return {
      today: day,
      mood,
      energy,
      sleep,
      water,
      workoutDays: new Set(workouts.map((w) => w.date)),
      focusByDay,
      focusSessions: sessions,
      habitsByDay,
      diaryDays,
      spendByDay,
      tasksDoneByDay,
    };
  }, [entries, wb, workouts, sessions, habits, log, tx, tasks]);
}

function Change({
  value,
  goodWhenUp = true,
  fresh = false,
}: {
  value: number | null;
  goodWhenUp?: boolean;
  /** Something this week, nothing last week. */
  fresh?: boolean;
}) {
  if (value === null || !Number.isFinite(value))
    return <small>{fresh ? 'nothing last week' : 'no data yet'}</small>;
  if (Math.abs(value) < 0.01) return <small>same as last week</small>;
  const up = value > 0;
  return (
    <small className={up === goodWhenUp ? 'ins-good' : 'ins-bad'}>
      {up ? <ArrowUp size={12} /> : <ArrowDown size={12} />} {Math.round(Math.abs(value) * 100)}% vs
      last week
    </small>
  );
}

function Bars({
  values,
  labels,
  best,
  format,
}: {
  values: number[];
  labels: string[];
  best?: number[];
  format?: (v: number) => string;
}) {
  const max = Math.max(1, ...values);
  return (
    <div
      className="ins-bars"
      role="img"
      aria-label={labels
        .map((l, i) => `${l}: ${format ? format(values[i]) : values[i]}`)
        .join(', ')}
    >
      {values.map((v, i) => (
        <div key={labels[i]} className={best?.includes(i) ? 'best' : ''}>
          <span className="ins-bar">
            <i style={{ height: `${(v / max) * 100}%` }} />
          </span>
          <small>{labels[i]}</small>
        </div>
      ))}
    </div>
  );
}

/** Patterns from your own entries. The more you log, the sharper they get. */
export function InsightsPage() {
  const d = useInsightData();
  const habits = useHabitsStore((s) => s.habits);
  const log = useHabitsStore((s) => s.log);
  const [outcome, setOutcome] = useState<'mood' | 'energy'>('mood');
  const list = factors(d, outcome);
  const logged = Object.keys(outcome === 'mood' ? d.mood : d.energy).length;
  const focus = focusHours(d.focusSessions);
  const tasksWeek = weekCompare(d.tasksDoneByDay, d.today);
  const focusWeek = weekCompare(d.focusByDay, d.today);
  const spendWeek = weekCompare(d.spendByDay, d.today);
  const habitDone: Record<string, number> = {};
  const habitPlanned: Record<string, number> = {};
  for (const [day, h] of Object.entries(d.habitsByDay)) {
    habitDone[day] = h.done;
    habitPlanned[day] = h.planned;
  }
  const hDone = weekCompare(habitDone, d.today);
  const hPlanned = weekCompare(habitPlanned, d.today);
  const habitPct = hPlanned.now ? hDone.now / hPlanned.now : null;
  const habitPctBefore = hPlanned.before ? hDone.before / hPlanned.before : null;
  const tasksByWd = byWeekday(d.tasksDoneByDay, d.today);
  const spendByWd = byWeekday(d.spendByDay, d.today);
  const bestTaskDay = tasksByWd.indexOf(Math.max(...tasksByWd));
  const consistency = habits
    .filter((h) => !h.archived)
    .map((h) => ({ h, rate: completionRate(h, log) }))
    .sort((a, b) => b.rate - a.rate);

  return (
    <>
      <PageHeader
        title="Insights"
        subtitle="Patterns from your own entries, worked out on this device"
      />

      <section className="ins-week" aria-label="The last 7 days">
        <div>
          <b>{tasksWeek.now}</b>
          <span>tasks done</span>
          <Change value={tasksWeek.change} fresh={tasksWeek.now > 0} />
        </div>
        <div>
          <b>{Math.round(focusWeek.now / 6) / 10} h</b>
          <span>focused</span>
          <Change value={focusWeek.change} fresh={focusWeek.now > 0} />
        </div>
        <div>
          <b>{habitPct === null ? '–' : `${Math.round(habitPct * 100)}%`}</b>
          <span>habits kept</span>
          <Change
            value={
              habitPct !== null && habitPctBefore
                ? (habitPct - habitPctBefore) / habitPctBefore
                : null
            }
          />
        </div>
        <div>
          <b>{inr(spendWeek.now)}</b>
          <span>spent</span>
          <Change value={spendWeek.change} goodWhenUp={false} fresh={spendWeek.now > 0} />
        </div>
      </section>

      <Card title={outcome === 'mood' ? 'What goes with your good days' : 'What gives you energy'}>
        <div className="segmented" role="group" aria-label="Compare by">
          <button
            type="button"
            aria-pressed={outcome === 'mood'}
            onClick={() => setOutcome('mood')}
          >
            Mood (diary)
          </button>
          <button
            type="button"
            aria-pressed={outcome === 'energy'}
            onClick={() => setOutcome('energy')}
          >
            Energy (Today)
          </button>
        </div>
        {list.length === 0 ? (
          <p className="settings-note ins-empty">
            Not enough yet. Log your {outcome === 'mood' ? 'mood in the diary' : 'energy on Today'}{' '}
            for about two weeks, and keep ticking habits, focus sessions and workouts. You have{' '}
            {logged} day{logged === 1 ? '' : 's'} so far.
          </p>
        ) : (
          <ul className="ins-factors">
            {list.map((f) => (
              <li key={f.label} className={f.diff >= 0 ? 'up' : 'down'}>
                <div>
                  <b>{f.label}</b>
                  <small>
                    {f.diff >= 0 ? 'Better' : 'Worse'} days:{' '}
                    {outcome === 'mood'
                      ? `${MOOD_WORDS[Math.round(f.withAvg)]} vs ${MOOD_WORDS[Math.round(f.withoutAvg)]}`
                      : `${f.withAvg.toFixed(1)} vs ${f.withoutAvg.toFixed(1)} out of 5`}{' '}
                    · {f.days} days
                  </small>
                </div>
                <span className="ins-diff">
                  {f.diff >= 0 ? '+' : ''}
                  {f.diff.toFixed(1)}
                </span>
              </li>
            ))}
          </ul>
        )}
        <p className="settings-note">These show what tends to go together, not what causes what.</p>
      </Card>

      <div className="ins-grid">
        <Card title="When you focus best">
          {focus.best.length ? (
            <>
              <p className="ins-lead">
                Best around{' '}
                <b>
                  {focus.best.map((h) => `${h % 12 || 12} ${h < 12 ? 'am' : 'pm'}`).join(' and ')}
                </b>
                . Plan hard work there.
              </p>
              <Bars
                values={focus.hours.map((x) => x.m)}
                labels={focus.hours.map((x) => hourLabel(x.h))}
                best={focus.best.map((h) => h - 6)}
                format={(v) => `${v} min`}
              />
            </>
          ) : (
            <p className="settings-note">Run a few focus sessions to see your best hours.</p>
          )}
        </Card>

        <Card title="Tasks done by weekday">
          {Math.max(...tasksByWd) > 0 ? (
            <>
              <p className="ins-lead">
                You get the most done on <b>{WEEKDAYS[bestTaskDay]}</b>.
              </p>
              <Bars
                values={tasksByWd}
                labels={WEEKDAYS}
                best={[bestTaskDay]}
                format={(v) => v.toFixed(1)}
              />
            </>
          ) : (
            <p className="settings-note">Tick off tasks to see your most productive days.</p>
          )}
        </Card>

        <Card title="Spending by weekday">
          {Math.max(...spendByWd) > 0 ? (
            <>
              <p className="ins-lead">
                You spend the most on <b>{WEEKDAYS[spendByWd.indexOf(Math.max(...spendByWd))]}</b>,
                about {inr(Math.round(Math.max(...spendByWd)))} on average.
              </p>
              <Bars
                values={spendByWd}
                labels={WEEKDAYS}
                best={[spendByWd.indexOf(Math.max(...spendByWd))]}
                format={(v) => inr(Math.round(v))}
              />
            </>
          ) : (
            <p className="settings-note">Add expenses in Money to see this.</p>
          )}
        </Card>

        <Card title="Habit consistency, last 30 days">
          {consistency.length ? (
            <ul className="ins-habits">
              {consistency.map(({ h, rate }) => (
                <li key={h.id}>
                  <span>
                    {h.icon} {h.name}
                  </span>
                  <b>{Math.round(rate * 100)}%</b>
                  <div className="goal-bar" aria-hidden>
                    <i style={{ width: `${rate * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="settings-note">Add habits to see how consistent you are.</p>
          )}
        </Card>
      </div>
    </>
  );
}
