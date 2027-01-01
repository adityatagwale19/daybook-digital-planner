import { useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight, Check, Circle, Moon, Star, Sunrise } from 'lucide-react';
import { Card } from '@/components/Card';
import { Sheet } from '@/components/Sheet';
import { burst } from '@/features/celebrate/confetti';
import { useDiaryStore } from '@/features/diary/diaryStore';
import { affirmationFor, useManifest } from '@/features/manifest/manifestStore';
import { RulesCheck } from '@/features/rules/RulesCheck';
import { useRules } from '@/features/rules/rulesStore';
import { tasksForDay } from '@/features/tasks/selectors';
import { useTasksStore } from '@/features/tasks/tasksStore';
import { dayLog, useWellbeing } from '@/features/wellbeing/wellbeingStore';
import { addDays } from '@/lib/date';
import { useYearStore } from '@/features/year/yearStore';

/*
 * Two short guided moments: a 2-minute morning plan (sleep, Top 3, intention) and an
 * evening shutdown (tick off, move the rest to tomorrow, check rules, one line for the diary).
 */
export function RitualCard({ day }: { day: string }) {
  const [open, setOpen] = useState<'morning' | 'evening' | null>(null);
  const hour = new Date().getHours();
  const evening = hour >= 17;
  const rules = useRules((s) => s.rules);
  const pinned = rules.filter((r) => r.pinned);
  const checks = useRules((s) => s.checks[day]);

  return (
    <>
      <Card>
        <div className="ritual-row">
          <button
            type="button"
            className="ritual"
            onClick={() => setOpen('morning')}
            data-now={!evening}
          >
            <Sunrise size={22} />
            <span>
              <b>Plan my morning</b>
              <small>2 minutes: sleep, Top 3, intention</small>
            </span>
          </button>
          <button
            type="button"
            className="ritual"
            onClick={() => setOpen('evening')}
            data-now={evening}
          >
            <Moon size={22} />
            <span>
              <b>Shut down my day</b>
              <small>Wrap up, rules, one line</small>
            </span>
          </button>
        </div>
        <FromPlan day={day} />
        {pinned.length > 0 && (
          <Link to="/rules" className="today-rules">
            <span className="hand">My rules</span>
            {pinned.map((r) => (
              <span key={r.id} className={`today-rule${checks?.[r.id] ? ' kept' : ''}`}>
                {checks?.[r.id] && <Check size={13} aria-label="Kept" />}
                {r.text}
              </span>
            ))}
          </Link>
        )}
      </Card>
      <Sheet open={open === 'morning'} title="Plan my morning" onClose={() => setOpen(null)}>
        {open === 'morning' && <Morning day={day} onDone={() => setOpen(null)} />}
      </Sheet>
      <Sheet open={open === 'evening'} title="Shut down my day" onClose={() => setOpen(null)}>
        {open === 'evening' && <Evening day={day} onDone={() => setOpen(null)} />}
      </Sheet>
    </>
  );
}

function Morning({ day, onDone }: { day: string; onDone: () => void }) {
  const tasks = useTasksStore((s) => s.tasks);
  const toggleTop = useTasksStore((s) => s.toggleTop);
  const days = useWellbeing((s) => s.days);
  const updateDay = useWellbeing((s) => s.updateDay);
  const affirmations = useManifest((s) => s.affirmations);
  const log = dayLog(days, day);
  const { top, due } = tasksForDay(tasks, day);
  const pickable = [...top, ...due.filter((t) => !t.done)].slice(0, 8);

  return (
    <div className="ritual-steps">
      <section>
        <h3>1. How did you sleep?</h3>
        <div className="segmented">
          {[5, 6, 7, 8, 9].map((h) => (
            <button
              key={h}
              type="button"
              aria-pressed={log.sleep === h}
              onClick={() => updateDay(day, { sleep: h })}
            >
              {h}h
            </button>
          ))}
        </div>
      </section>
      <section>
        <h3>2. Pick today’s Top 3</h3>
        {pickable.length === 0 ? (
          <p className="settings-note">Nothing planned yet. Add tasks on Today first.</p>
        ) : (
          <ul className="ritual-list">
            {pickable.map((t) => (
              <li key={t.id}>
                <button
                  type="button"
                  className="ritual-pick"
                  aria-pressed={t.top === day}
                  onClick={() => toggleTop(t.id)}
                >
                  <Star size={16} /> {t.title}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section>
        <h3>3. Today I want to…</h3>
        <input
          className="hand ritual-hand"
          value={log.intention}
          maxLength={80}
          placeholder="feel calm and finish the big thing"
          onChange={(e) => updateDay(day, { intention: e.target.value })}
        />
      </section>
      {affirmations.length > 0 && (
        <blockquote className="ritual-quote">{affirmationFor(affirmations, day)}</blockquote>
      )}
      <button
        type="button"
        className="btn"
        onClick={() => {
          burst(innerWidth / 2, innerHeight / 3, { count: 50 });
          onDone();
        }}
      >
        Start my day <ArrowRight size={16} />
      </button>
    </div>
  );
}

function Evening({ day, onDone }: { day: string; onDone: () => void }) {
  const tasks = useTasksStore((s) => s.tasks);
  const toggleTask = useTasksStore((s) => s.toggleTask);
  const updateTask = useTasksStore((s) => s.updateTask);
  const entry = useDiaryStore((s) => s.entries[day]);
  const updateEntry = useDiaryStore((s) => s.updateEntry);
  const [moved, setMoved] = useState(0);
  const { top, due } = tasksForDay(tasks, day);
  const todays = [...top, ...due];
  const left = todays.filter((t) => !t.done);

  return (
    <div className="ritual-steps">
      <section>
        <h3>1. What did you finish?</h3>
        {todays.length === 0 ? (
          <p className="settings-note">No tasks today.</p>
        ) : (
          <ul className="ritual-list">
            {todays.map((t) => (
              <li key={t.id}>
                <button
                  type="button"
                  className="ritual-pick"
                  aria-pressed={t.done}
                  onClick={() => toggleTask(t.id)}
                >
                  {t.done ? <Check size={16} /> : <Circle size={16} />} {t.title}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section>
        <h3>2. Move the rest to tomorrow</h3>
        {left.length ? (
          <button
            type="button"
            className="btn ghost"
            onClick={() => {
              left.forEach((t) => updateTask(t.id, { due: addDays(day, 1), top: null }));
              setMoved(left.length);
            }}
          >
            Move {left.length} to tomorrow
          </button>
        ) : (
          <p className="settings-note">
            {moved ? `${moved} moved. Tomorrow is ready.` : 'Nothing left. Well done.'}
          </p>
        )}
      </section>
      <section>
        <h3>3. Did I keep my rules?</h3>
        <RulesCheck onlyPinned />
      </section>
      <section>
        <h3>4. One line about today</h3>
        <input
          className="hand ritual-hand"
          value={entry?.text ?? ''}
          placeholder="Today felt…"
          onChange={(e) => updateEntry(day, { text: e.target.value })}
        />
        <p className="settings-note">Saved to your diary.</p>
      </section>
      <button
        type="button"
        className="btn"
        onClick={() => {
          burst(innerWidth / 2, innerHeight / 3, { count: 40 });
          onDone();
        }}
      >
        Close the day <Moon size={16} />
      </button>
    </div>
  );
}

/** One unfinished square from this year's plan grid, a new one each day. */
function FromPlan({ day }: { day: string }) {
  const year = Number(day.slice(0, 4));
  const grid = useYearStore((s) => s.years[year]?.grid);
  const addTask = useTasksStore((s) => s.addTask);
  const [added, setAdded] = useState(false);
  if (!grid) return null;
  const open = grid.areas.flatMap((a) =>
    a.actions.filter((x) => x.text.trim() && !x.done).map((x) => ({ area: a.name, text: x.text })),
  );
  if (open.length === 0) return null;
  const pick = open[Number(day.replaceAll('-', '')) % open.length];
  return (
    <p className="from-plan">
      <span className="hand">From your {year} plan</span>
      <b>{pick.text}</b>
      <small>{pick.area}</small>
      <button
        type="button"
        className="chip"
        disabled={added}
        onClick={() => {
          addTask({ title: pick.text, due: day, tag: pick.area.toLowerCase() });
          setAdded(true);
        }}
      >
        {added ? 'Added to today' : 'Do it today'}
      </button>
    </p>
  );
}
