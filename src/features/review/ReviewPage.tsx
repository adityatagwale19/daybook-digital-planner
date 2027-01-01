import { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, ChevronLeft, ChevronRight, Printer } from 'lucide-react';
import { Card } from '@/components/Card';
import { PageHeader } from '@/components/PageHeader';
import { addDays, parseYmd, today } from '@/lib/date';
import { useStoreReady } from '@/lib/storage/createCollection';
import { inr } from '@/lib/money';
import { MOODS, useDiaryStore } from '@/features/diary/diaryStore';
import { minutesOn, useFocusStore } from '@/features/focus/focusStore';
import { useHabitsStore } from '@/features/habits/habitsStore';
import { useMoneyStore } from '@/features/money/moneyStore';
import { useTasksStore } from '@/features/tasks/tasksStore';
import { useWellbeing } from '@/features/wellbeing/wellbeingStore';
import { emptyReview, useReviews } from './reviewStore';
import { reviewWeek, weekStats } from './weekStats';
import './ReviewPage.css';

const STEPS = ['Your week', 'Wins', 'What got in the way', 'Next week'];
const label = (ymd: string) =>
  parseYmd(ymd).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

/** A short guided weekly review: look at the numbers, note wins and blockers, pick next week's three priorities. */
export function ReviewPage() {
  const ready = useStoreReady(useReviews);
  const [monday, setMonday] = useState(() => reviewWeek(today()));
  const [step, setStep] = useState(0);
  const review = useReviews((s) => s.weeks[monday]) ?? emptyReview();
  const update = useReviews((s) => s.update);

  const tasks = useTasksStore((s) => s.tasks);
  const addTask = useTasksStore((s) => s.addTask);
  const { habits, log } = useHabitsStore();
  const diary = useDiaryStore((s) => s.entries);
  const days = useWellbeing((s) => s.days);
  const transactions = useMoneyStore((s) => s.transactions);
  const sessions = useFocusStore((s) => s.sessions);
  if (!ready) return null;

  const stats = weekStats(monday, {
    tasks,
    habits,
    log,
    diary,
    days,
    transactions,
    focusMins: (d) => minutesOn(sessions, d),
  });
  const nextMonday = addDays(monday, 7);
  // A late review should not file priorities in the past.
  const dueOn = nextMonday < today() ? today() : nextMonday;

  const finish = () => {
    review.priorities
      .filter((p) => p.trim())
      .forEach((title) => addTask({ title: title.trim(), due: dueOn, priority: 1 }));
    update(monday, { done: true });
  };

  return (
    <>
      <PageHeader
        title="Weekly review"
        subtitle={`${label(monday)} – ${label(addDays(monday, 6))}`}
        actions={
          <div className="year-switch">
            <button
              type="button"
              className="icon-btn"
              aria-label="Print or save as PDF"
              title="Print or save as PDF"
              onClick={() => window.print()}
            >
              <Printer size={18} />
            </button>
            <button
              type="button"
              className="icon-btn"
              aria-label="Previous week"
              onClick={() => {
                setMonday(addDays(monday, -7));
                setStep(0);
              }}
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              className="icon-btn"
              aria-label="Next week"
              onClick={() => {
                setMonday(addDays(monday, 7));
                setStep(0);
              }}
            >
              <ChevronRight size={18} />
            </button>
          </div>
        }
      />

      {review.done ? (
        <Card title="Week reviewed">
          <p className="review-done">
            <Check size={20} aria-hidden /> Nice work closing the week. Your priorities are on next
            Monday’s list.
          </p>
          {review.wins && (
            <p>
              <b>Wins:</b> {review.wins}
            </p>
          )}
          {review.blockers && (
            <p>
              <b>In the way:</b> {review.blockers}
            </p>
          )}
          <button
            type="button"
            className="link-btn"
            onClick={() => {
              update(monday, { done: false });
              setStep(0);
            }}
          >
            Edit this review
          </button>
        </Card>
      ) : (
        <>
          <ol className="review-steps" aria-label="Steps">
            {STEPS.map((s, i) => (
              <li key={s} className={i === step ? 'now' : i < step ? 'past' : ''}>
                {s}
              </li>
            ))}
          </ol>

          {step === 0 && (
            <Card title="Your week in numbers">
              <div className="review-stats">
                <div>
                  <b>{stats.tasksDone}</b>
                  <small>tasks done</small>
                </div>
                <div>
                  <b>{stats.habitRate === null ? '–' : `${Math.round(stats.habitRate * 100)}%`}</b>
                  <small>habits kept</small>
                </div>
                <div>
                  <b>{stats.focus}</b>
                  <small>focus minutes</small>
                </div>
                <div>
                  <b>{inr(stats.spent)}</b>
                  <small>spent</small>
                </div>
                <div>
                  <b>{stats.avgWater.toFixed(1)}</b>
                  <small>glasses of water a day</small>
                </div>
                <div>
                  <b>{stats.avgSleep === null ? '–' : `${stats.avgSleep.toFixed(1)}h`}</b>
                  <small>sleep a night</small>
                </div>
              </div>

              <p className="checkin-label">Mood</p>
              <div className="review-week">
                {stats.days.map((d, i) => (
                  <div key={d}>
                    <span
                      aria-label={stats.moods[i] ? MOODS[stats.moods[i]! - 1].label : 'No mood'}
                    >
                      {stats.moods[i] ? MOODS[stats.moods[i]! - 1].emoji : '·'}
                    </span>
                    <small>{parseYmd(d).toLocaleDateString('en-IN', { weekday: 'narrow' })}</small>
                  </div>
                ))}
              </div>

              <p className="checkin-label">Sleep</p>
              <div
                className="sleep-bars"
                role="img"
                aria-label={`Sleep each night: ${stats.sleep.map((s) => (s === null ? 'not logged' : `${s} hours`)).join(', ')}`}
              >
                {stats.sleep.map((s, i) => (
                  <div key={i}>
                    <i
                      style={{ height: `${s ? Math.min(100, (s / 10) * 100) : 0}%` }}
                      className={s === null ? 'none' : s < 6 ? 'low' : ''}
                    />
                    <small>{s ?? ''}</small>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {step === 1 && (
            <Card title="What went well?">
              <textarea
                rows={5}
                value={review.wins}
                onChange={(e) => update(monday, { wins: e.target.value })}
                placeholder="Small wins count too."
                aria-label="Wins"
              />
            </Card>
          )}

          {step === 2 && (
            <Card title="What got in the way?">
              <textarea
                rows={5}
                value={review.blockers}
                onChange={(e) => update(monday, { blockers: e.target.value })}
                placeholder="No judgement, just notice it."
                aria-label="What got in the way"
              />
            </Card>
          )}

          {step === 3 && (
            <Card title={`Three priorities for the week of ${label(nextMonday)}`}>
              {review.priorities.map((p, i) => (
                <label key={i} className="field">
                  <span>Priority {i + 1}</span>
                  <input
                    value={p}
                    maxLength={100}
                    onChange={(e) =>
                      update(monday, {
                        priorities: review.priorities.map((x, j) => (j === i ? e.target.value : x)),
                      })
                    }
                  />
                </label>
              ))}
              <p className="settings-note">
                {dueOn === nextMonday
                  ? 'They’ll be added as tasks for next Monday.'
                  : 'They’ll be added as tasks for today.'}
              </p>
            </Card>
          )}

          <div className="row review-nav">
            {step > 0 && (
              <button type="button" className="btn ghost" onClick={() => setStep(step - 1)}>
                <ArrowLeft size={16} aria-hidden /> Back
              </button>
            )}
            {step < STEPS.length - 1 ? (
              <button type="button" className="btn" onClick={() => setStep(step + 1)}>
                Next <ArrowRight size={16} aria-hidden />
              </button>
            ) : (
              <button type="button" className="btn" onClick={finish}>
                <Check size={16} aria-hidden /> Finish review
              </button>
            )}
          </div>
        </>
      )}
    </>
  );
}
