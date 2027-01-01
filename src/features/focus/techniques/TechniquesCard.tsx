import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Check, Play, X } from 'lucide-react';
import { Card } from '@/components/Card';
import { burstFrom } from '@/features/celebrate/confetti';
import { useTasksStore } from '@/features/tasks/tasksStore';
import { addDays, today } from '@/lib/date';
import { playChime } from '../chime';
import { useFocusStore } from '../focusStore';
import { PLAN_SLOTS, planFor, TECHNIQUES, usePlans, type PlanKind } from './techniques';
import './Techniques.css';

/** Ways to get going, each with a button that sets it up. */
export function TechniquesCard() {
  const [pick, setPick] = useState('two-minute');
  const t = TECHNIQUES.find((x) => x.id === pick)!;
  const focus = useFocusStore();
  const a = t.action;

  return (
    <Card title="Ways to get going">
      <div className="tech-chips" role="tablist" aria-label="Techniques">
        {TECHNIQUES.map((x) => (
          <button
            key={x.id}
            type="button"
            role="tab"
            aria-selected={x.id === pick}
            className="chip"
            aria-pressed={x.id === pick}
            onClick={() => setPick(x.id)}
          >
            {x.name}
          </button>
        ))}
      </div>

      <div className="tech-detail" role="tabpanel">
        <p className="tech-when hand">{t.when}</p>
        <ol className="tech-how">
          {t.how.map((h) => (
            <li key={h}>{h}</li>
          ))}
        </ol>

        {a.kind === 'timer' && (
          <button
            type="button"
            className="btn"
            disabled={!!focus.run}
            onClick={() => {
              focus.setLengths(a.work, a.rest);
              focus.start();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            <Play size={16} /> Start {a.work} min
          </button>
        )}
        {a.kind === 'quick' && <QuickTimer key={t.id} minutes={a.minutes} />}
        {a.kind === 'frog' && <Frog />}
        {a.kind === 'plan' && <DayPlanBox key={a.plan} plan={a.plan} />}
        {a.kind === 'link' && (
          <Link to={a.to} className="btn">
            {a.label}
          </Link>
        )}
        {a.kind === 'timer' && focus.run && (
          <p className="settings-note">Finish or reset the timer above first.</p>
        )}
      </div>
    </Card>
  );
}

/** A short countdown for one small task: the two-minute rule or "just five minutes". */
function QuickTimer({ minutes }: { minutes: number }) {
  const [task, setTask] = useState('');
  const [endsAt, setEndsAt] = useState<number | null>(null);
  const [left, setLeft] = useState(minutes * 60);
  const [state, setState] = useState<'idle' | 'running' | 'ended' | 'done'>('idle');
  const focus = useFocusStore();

  useEffect(() => {
    if (state !== 'running' || endsAt === null) return;
    const id = setInterval(() => {
      const s = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
      setLeft(s);
      if (s === 0) {
        setState('ended');
        if (useFocusStore.getState().sound) playChime();
      }
    }, 250);
    return () => clearInterval(id);
  }, [state, endsAt]);

  const mm = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;

  if (state === 'done')
    return (
      <p className="tech-win">
        <Check size={18} /> Done{task ? `: ${task}` : ''}. One less thing on your mind.
        <button
          type="button"
          className="btn ghost"
          onClick={() => (setState('idle'), setTask(''), setLeft(minutes * 60))}
        >
          Another
        </button>
      </p>
    );

  return (
    <div className="quick-timer">
      <input
        value={task}
        onChange={(e) => setTask(e.target.value)}
        placeholder={
          minutes <= 2 ? 'Reply to Rahul, wash the cup…' : 'The thing you keep putting off'
        }
        aria-label="What are you doing?"
        disabled={state === 'running'}
      />
      <b className={`quick-clock${state === 'running' ? ' is-on' : ''}`} aria-live="polite">
        {mm}
      </b>
      {state === 'idle' && (
        <button
          type="button"
          className="btn"
          onClick={() => {
            setEndsAt(Date.now() + minutes * 60_000);
            setLeft(minutes * 60);
            setState('running');
          }}
        >
          <Play size={16} /> Do it now
        </button>
      )}
      {(state === 'running' || state === 'ended') && (
        <button
          type="button"
          className="btn"
          onClick={(e) => {
            burstFrom(e.currentTarget, { count: 30 });
            setState('done');
          }}
        >
          <Check size={16} /> Finished
        </button>
      )}
      {state === 'running' && (
        <button
          type="button"
          className="icon-btn"
          aria-label="Stop"
          onClick={() => (setState('idle'), setLeft(minutes * 60))}
        >
          <X size={18} />
        </button>
      )}
      {state === 'ended' && (
        <p className="quick-ended">
          Time’s up. You can stop here, or{' '}
          <button
            type="button"
            className="link-btn"
            disabled={!!focus.run}
            onClick={() => {
              focus.setLengths(25, 5);
              focus.start();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            keep going for 25 minutes
          </button>
          .
        </p>
      )}
    </div>
  );
}

/** Pick today's frog from your to-do and start on it. */
function Frog() {
  const tasks = useTasksStore((s) => s.tasks);
  const focus = useFocusStore();
  const day = today();
  const open = tasks.filter((t) => !t.done && (t.due === null || t.due <= day));
  const [id, setId] = useState(open[0]?.id ?? '');
  if (!open.length)
    return (
      <p className="settings-note">
        Nothing due on your to-do. <Link to="/tasks">Add the hard task</Link> first.
      </p>
    );
  return (
    <div className="quick-timer">
      <select value={id} onChange={(e) => setId(e.target.value)} aria-label="Your frog">
        {open.map((t) => (
          <option key={t.id} value={t.id}>
            {t.title}
          </option>
        ))}
      </select>
      <button
        type="button"
        className="btn"
        disabled={!!focus.run}
        onClick={() => {
          focus.setTask(id);
          focus.setLengths(50, 10);
          focus.start();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      >
        <Play size={16} /> Eat it first
      </button>
    </div>
  );
}

/** The 1-3-5 list or the Ivy Lee six, for today or tomorrow. */
function DayPlanBox({ plan }: { plan: PlanKind }) {
  const [when, setWhen] = useState<'today' | 'tomorrow'>(
    plan === 'ivy' && new Date().getHours() >= 17 ? 'tomorrow' : 'today',
  );
  const day = when === 'today' ? today() : addDays(today(), 1);
  const plans = usePlans((s) => s.plans);
  const { setItem, toggle } = usePlans.getState();
  const p = planFor(plans, plan, day);
  const filled = p.items.filter((x) => x.trim()).length;
  const done = p.items.filter((x, i) => x.trim() && p.done[i]).length;
  let n = 0;
  return (
    <div className="day-plan">
      <div className="row">
        <div className="segmented" role="group" aria-label="Which day">
          <button type="button" aria-pressed={when === 'today'} onClick={() => setWhen('today')}>
            Today
          </button>
          <button
            type="button"
            aria-pressed={when === 'tomorrow'}
            onClick={() => setWhen('tomorrow')}
          >
            Tomorrow
          </button>
        </div>
        {filled > 0 && (
          <span className="settings-note">
            {done} of {filled} done
          </span>
        )}
      </div>
      {PLAN_SLOTS[plan].map((g) => (
        <fieldset key={g.label} className="day-plan-group">
          <legend>{g.label}</legend>
          {Array.from({ length: g.count }, () => {
            const i = n++;
            return (
              <div key={i} className={`day-plan-row${p.done[i] ? ' is-done' : ''}`}>
                <button
                  type="button"
                  className="tick"
                  aria-pressed={p.done[i]}
                  aria-label={p.done[i] ? 'Not done' : 'Done'}
                  disabled={!p.items[i]?.trim()}
                  onClick={(e) => {
                    toggle(plan, day, i);
                    if (!p.done[i]) burstFrom(e.currentTarget, { count: 14 });
                  }}
                >
                  {p.done[i] && <Check size={14} />}
                </button>
                <span className="day-plan-n">{plan === 'ivy' ? i + 1 : ''}</span>
                <input
                  value={p.items[i] ?? ''}
                  onChange={(e) => setItem(plan, day, i, e.target.value)}
                  placeholder={i === 0 ? 'The one that matters most' : ''}
                  aria-label={`${g.label}, ${i + 1}`}
                />
              </div>
            );
          })}
        </fieldset>
      ))}
    </div>
  );
}
