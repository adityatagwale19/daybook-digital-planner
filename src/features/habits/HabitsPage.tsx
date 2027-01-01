import { FileActions } from '@/components/FileActions';
import { exportHabits } from '@/features/io/pageFiles';
import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { Check, Flame, Plus } from 'lucide-react';
import { Card } from '@/components/Card';
import { PageHeader } from '@/components/PageHeader';
import { addDays, parseYmd, today } from '@/lib/date';
import { HabitEditor } from './HabitEditor';
import { useHabitsStore } from './habitsStore';
import {
  bestStreak,
  completionRate,
  currentStreak,
  daysLabel,
  isDone,
  isPlanned,
  missedLastTime,
  restPassUsed,
} from './streaks';
import { useWellbeing } from '@/features/wellbeing/wellbeingStore';
import { HABIT_SUGGESTIONS, type Habit } from './types';
import { Scene } from '@/features/today/Scene';
import { phaseOf } from '@/features/today/scene';
import '@/features/today/Scene.css';
import { HabitTemplates } from './HabitTemplates';
import { Reorder } from '@/components/Reorder';
import './HabitsPage.css';
import { celebrateHabit } from '@/features/celebrate/cheers';

export function HabitsPage() {
  const habits = useHabitsStore((s) => s.habits);
  const log = useHabitsStore((s) => s.log);
  const toggleHabit = useHabitsStore((s) => s.toggleHabit);
  const restPasses = useWellbeing((s) => s.restPasses);
  const setPrefs = useWellbeing((s) => s.setPrefs);

  const [params, setParams] = useSearchParams();
  const newFromLink = params.get('new') === 'habit';
  const [editing, setEditing] = useState<Habit | null>(null);
  const [creating, setCreating] = useState<{ name: string; icon: string } | null | false>(false);

  const [arranging, setArranging] = useState(false);
  const day = today();
  const active = habits.filter((h) => !h.archived);
  const paused = habits.filter((h) => h.archived);
  const plannedToday = active.filter((h) => isPlanned(h, day));
  const doneToday = plannedToday.filter((h) => isDone(log, h, day)).length;
  const week = Array.from({ length: 7 }, (_, i) => addDays(day, i - 6));

  return (
    <>
      <PageHeader
        title="Habits"
        subtitle={
          plannedToday.length
            ? `${doneToday} of ${plannedToday.length} done today`
            : 'Small things, every day'
        }
        actions={
          <>
            {habits.length > 1 && (
              <button
                type="button"
                className="btn ghost"
                aria-pressed={arranging}
                onClick={() => setArranging(!arranging)}
              >
                {arranging ? 'Done' : 'Reorder'}
              </button>
            )}
            <button type="button" className="btn" onClick={() => setCreating(null)}>
              <Plus size={18} aria-hidden /> New
            </button>
          </>
        }
      />
      <div className="page-files">
        <FileActions exports={[{ label: 'Last 90 days (.csv)', run: exportHabits }]} />
      </div>

      {plannedToday.length > 0 && (
        <div
          className="habit-garden"
          aria-label={`${doneToday} of ${plannedToday.length} flowers in bloom`}
          role="img"
        >
          <Scene
            phase={phaseOf(new Date().getHours())}
            buds={plannedToday.length}
            blooms={doneToday}
          />
          <span>
            🌸 {doneToday} of {plannedToday.length} in bloom
          </span>
        </div>
      )}

      {active.length > 0 && (
        <label className="rest-toggle">
          <input
            type="checkbox"
            checked={restPasses}
            onChange={(e) => setPrefs({ restPasses: e.target.checked })}
          />
          <span>
            <b>Forgive a missed day</b>
            <small>One missed day a week won’t break a streak. Life happens.</small>
          </span>
        </label>
      )}

      {active.length === 0 && (
        <Card title="Start with one">
          <p className="settings-note">Pick a small habit. You can change the days later.</p>
          <div className="suggestions">
            {HABIT_SUGGESTIONS.map((s) => (
              <button key={s.name} type="button" className="chip" onClick={() => setCreating(s)}>
                {s.icon} {s.name}
              </button>
            ))}
          </div>
        </Card>
      )}

      {arranging && (
        <Card title="Drag to change the order">
          <Reorder
            items={habits.filter((h) => !h.archived)}
            label={(h) => h.name}
            onReorder={(next) => useHabitsStore.getState().reorderHabits(next.map((h) => h.id))}
          >
            {(h) => (
              <span className="list-row-name">
                {h.icon} {h.name}
              </span>
            )}
          </Reorder>
        </Card>
      )}

      <HabitTemplates />

      <div className="habit-list">
        {active.map((h) => {
          const planned = isPlanned(h, day);
          const done = isDone(log, h, day);
          const streak = currentStreak(h, log, day, restPasses);
          const rested = restPasses && restPassUsed(h, log, day);
          const nudge = missedLastTime(h, log, day);
          return (
            <article key={h.id} className={`habit ${done ? 'is-done' : ''}`}>
              <div className="habit-top">
                <button
                  type="button"
                  className="habit-tick"
                  role="checkbox"
                  aria-checked={done}
                  aria-label={`${h.name} today`}
                  disabled={!planned && !done}
                  onClick={(e) => {
                    const el = e.currentTarget;
                    toggleHabit(h.id, day);
                    if (!done)
                      celebrateHabit(
                        el,
                        h.name,
                        currentStreak(h, useHabitsStore.getState().log, day, restPasses),
                      );
                  }}
                >
                  {done ? (
                    <Check size={22} strokeWidth={3} aria-hidden />
                  ) : (
                    <span aria-hidden>{h.icon}</span>
                  )}
                </button>

                <button type="button" className="habit-info" onClick={() => setEditing(h)}>
                  <b>{h.name}</b>
                  {h.after && <span className="habit-after hand">After I {h.after}</span>}
                  <small>
                    {planned ? daysLabel(h.days) : `Rest day · ${daysLabel(h.days)}`}
                    {rested && <span className="habit-rest"> · 🛟 Rest pass used this week</span>}
                    {nudge && !rested && (
                      <span className="habit-nudge"> · Missed last time. Don’t miss twice.</span>
                    )}
                  </small>
                </button>

                <span
                  className={`habit-streak ${streak > 0 ? 'is-on' : ''}`}
                  aria-label={`${streak} day streak`}
                >
                  <Flame size={16} aria-hidden /> {streak}
                </span>
              </div>

              <div className="habit-week" role="group" aria-label={`${h.name}, last 7 days`}>
                {week.map((d) => {
                  const p = isPlanned(h, d) || isDone(log, h, d);
                  const dn = isDone(log, h, d);
                  const label = parseYmd(d).toLocaleDateString('en-IN', { weekday: 'short' });
                  return (
                    <button
                      key={d}
                      type="button"
                      className={`habit-day ${dn ? 'is-done' : ''} ${p ? '' : 'is-off'} ${d === day ? 'is-today' : ''}`}
                      aria-label={`${label} ${parseYmd(d).getDate()}: ${dn ? 'done' : 'not done'}`}
                      aria-pressed={dn}
                      onClick={() => toggleHabit(h.id, d)}
                    >
                      <span>{label[0]}</span>
                      <i />
                    </button>
                  );
                })}
              </div>

              <p className="habit-stats">
                Best {bestStreak(h, log, day)} days ·{' '}
                {Math.round(completionRate(h, log, 30, day) * 100)}% in the last 30 days
              </p>
            </article>
          );
        })}
      </div>

      {paused.length > 0 && (
        <Card title="Paused">
          {paused.map((h) => (
            <button key={h.id} type="button" className="paused-habit" onClick={() => setEditing(h)}>
              {h.icon} {h.name}
            </button>
          ))}
        </Card>
      )}

      <HabitEditor
        open={editing !== null || creating !== false || newFromLink}
        habit={editing}
        preset={creating || null}
        onClose={() => {
          setEditing(null);
          setCreating(false);
          if (newFromLink) setParams({}, { replace: true });
        }}
      />
    </>
  );
}
