import { useState, type FormEvent } from 'react';
import { Check, Flame, Trash2 } from 'lucide-react';
import { Card } from '@/components/Card';
import { PageHeader } from '@/components/PageHeader';
import { ProgressRing } from '@/components/ProgressRing';
import { dayOfWeek, relativeDay, today } from '@/lib/date';
import { useStoreReady } from '@/lib/storage/createCollection';
import { activeStreak, useFitness, weekMinutes, WORKOUT_TYPES } from './fitnessStore';
import './FitnessPage.css';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function FitnessPage() {
  const ready = useStoreReady(useFitness);
  const f = useFitness();
  const [type, setType] = useState('Walk');
  const [minutes, setMinutes] = useState('30');
  const [note, setNote] = useState('');
  const [kg, setKg] = useState('');
  const [editPlan, setEditPlan] = useState(false);
  if (!ready) return null;

  const day = today();
  const plannedToday = f.plan[dayOfWeek(day)];
  const doneToday = f.workouts.filter((w) => w.date === day);
  const mins = weekMinutes(f.workouts, day);
  const streak = activeStreak(f.workouts, day);
  const lastWeights = f.weights.slice(-12);
  const [minKg, maxKg] = [
    Math.min(...lastWeights.map((w) => w.kg)),
    Math.max(...lastWeights.map((w) => w.kg)),
  ];

  const log = (e: FormEvent) => {
    e.preventDefault();
    const m = Number(minutes);
    if (!m) return;
    f.logWorkout({ date: day, type, minutes: m, note: note.trim() });
    setNote('');
  };

  return (
    <>
      <PageHeader
        title="Fitness"
        subtitle={
          streak
            ? `🔥 ${streak} active day${streak === 1 ? '' : 's'} in a row`
            : 'Move a little every day'
        }
      />

      <section className="today-hero">
        <ProgressRing value={mins / (f.weeklyGoal || 150)} label="Minutes this week">
          <span className="today-count">
            <b>{mins}</b>/{f.weeklyGoal}
          </span>
        </ProgressRing>
        <div>
          <p className="today-cheer">
            {mins >= f.weeklyGoal
              ? 'Weekly goal reached. Strong work.'
              : `${f.weeklyGoal - mins} active minutes to go this week.`}
          </p>
          <p className="today-next">Today’s plan: {plannedToday || 'Rest day'}</p>
        </div>
      </section>

      <Card title="Log a workout">
        {plannedToday && doneToday.length === 0 && (
          <button
            type="button"
            className="btn"
            style={{ marginBottom: 12 }}
            onClick={() => f.logWorkout({ date: day, type: plannedToday, minutes: 45, note: '' })}
          >
            <Check size={18} aria-hidden /> Did today’s plan ({plannedToday})
          </button>
        )}
        <form onSubmit={log}>
          <div className="tag-filter" role="radiogroup" aria-label="Workout type">
            {WORKOUT_TYPES.map((t) => (
              <button
                key={t}
                type="button"
                role="radio"
                aria-checked={type === t}
                aria-pressed={type === t}
                className="chip"
                onClick={() => setType(t)}
              >
                {t}
              </button>
            ))}
          </div>
          <div className="field-row">
            <label className="field">
              Minutes
              <input
                inputMode="numeric"
                value={minutes}
                onChange={(e) => setMinutes(e.target.value.replace(/\D/g, ''))}
              />
            </label>
            <label className="field">
              Note
              <input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="5 km, chest day…"
              />
            </label>
          </div>
          <button type="submit" className="btn ghost">
            Log it
          </button>
        </form>
        {doneToday.length > 0 && (
          <ul className="check-list" style={{ marginTop: 12 }}>
            {doneToday.map((w) => (
              <li key={w.id}>
                <Flame size={16} aria-hidden style={{ color: 'var(--acc)' }} />
                <span className="check-text">
                  {w.type} · {w.minutes} min{w.note && ` · ${w.note}`}
                </span>
                <button
                  type="button"
                  className="icon-btn"
                  aria-label="Delete workout"
                  onClick={() => f.removeWorkout(w.id)}
                >
                  <Trash2 size={16} aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card title="Week plan">
        <div className="week-plan">
          {[1, 2, 3, 4, 5, 6, 0].map((d) => (
            <label key={d} className={`plan-day ${d === dayOfWeek(day) ? 'is-today' : ''}`}>
              <small>{DAYS[d]}</small>
              {editPlan ? (
                <input
                  value={f.plan[d]}
                  onChange={(e) => f.setPlan(d, e.target.value)}
                  placeholder="Rest"
                  aria-label={`${DAYS[d]} plan`}
                />
              ) : (
                <span>{f.plan[d] || 'Rest'}</span>
              )}
            </label>
          ))}
        </div>
        <button type="button" className="link-btn" onClick={() => setEditPlan((v) => !v)}>
          {editPlan ? 'Done' : 'Edit plan'}
        </button>
      </Card>

      <Card title="Weight">
        <form
          className="quick-add"
          onSubmit={(e) => {
            e.preventDefault();
            const v = parseFloat(kg);
            if (v > 20 && v < 400) f.logWeight(v);
            setKg('');
          }}
        >
          <input
            inputMode="decimal"
            value={kg}
            onChange={(e) => setKg(e.target.value)}
            placeholder="Today’s weight in kg"
            aria-label="Weight in kg"
          />
          <button type="submit" className="btn" disabled={!kg}>
            Save
          </button>
        </form>
        {lastWeights.length > 1 && (
          <div
            className="weight-chart"
            role="img"
            aria-label={`Weight from ${lastWeights[0].kg} to ${lastWeights[lastWeights.length - 1].kg} kg`}
          >
            {lastWeights.map((w) => (
              <div key={w.date}>
                <span
                  style={{
                    height: `${maxKg === minKg ? 50 : 15 + ((w.kg - minKg) / (maxKg - minKg)) * 85}%`,
                  }}
                />
                <small>{w.kg}</small>
              </div>
            ))}
          </div>
        )}
        {lastWeights.length > 0 && (
          <p className="settings-note">
            Last: {lastWeights[lastWeights.length - 1].kg} kg (
            {relativeDay(lastWeights[lastWeights.length - 1].date)})
          </p>
        )}
      </Card>
    </>
  );
}
