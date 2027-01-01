import { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, SkipForward } from 'lucide-react';
import { Card } from '@/components/Card';
import { PageHeader } from '@/components/PageHeader';
import { ProgressRing } from '@/components/ProgressRing';
import { useTasksStore } from '@/features/tasks/tasksStore';
import { addDays, parseYmd, today } from '@/lib/date';
import { playChime } from './chime';
import { minutesOn, remainingMs, useFocusStore } from './focusStore';
import { playSound, setVolume, SOUNDS, type SoundId } from './sounds';
import { TechniquesCard } from './techniques/TechniquesCard';
import './FocusPage.css';

const PRESETS: [number, number][] = [
  [25, 5],
  [50, 10],
  [15, 3],
  [90, 15],
  [52, 17],
];

const clock = (ms: number) => {
  const total = Math.ceil(ms / 1000);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
};

export function FocusPage() {
  const focus = useFocusStore();
  const tasks = useTasksStore((s) => s.tasks);
  const [now, setNow] = useState(() => Date.now());

  const run = focus.run;
  const left = run ? remainingMs(run, now) : focus.workMins * 60_000;
  const total = run ? run.totalMs : focus.workMins * 60_000;
  const running = !!run && !run.paused;
  const day = today();
  const openTasks = tasks.filter((t) => !t.done && (t.due === null || t.due <= day));
  const taskTitle = tasks.find((t) => t.id === focus.taskId)?.title ?? '';

  // Tick while running, and finish the phase when time is up.
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      const t = Date.now();
      setNow(t);
      const current = useFocusStore.getState().run;
      if (current && remainingMs(current, t) <= 0) {
        if (useFocusStore.getState().sound) playChime();
        useFocusStore.getState().finishPhase(taskTitle);
      }
    }, 500);
    return () => clearInterval(id);
  }, [running, taskTitle]);

  // Show the countdown in the browser tab.
  useEffect(() => {
    if (!run) return;
    document.title = `${clock(left)} · ${run.phase === 'work' ? 'Focus' : 'Break'}`;
    return () => {
      document.title = 'Daycraft';
    };
  }, [left, run]);

  const week = Array.from({ length: 7 }, (_, i) => addDays(day, i - 6));
  const weekMins = week.map((d) => minutesOn(focus.sessions, d));
  const maxMins = Math.max(60, ...weekMins);
  const todaySessions = focus.sessions.filter((s) => s.day === day).reverse();

  return (
    <>
      <PageHeader
        title="Focus"
        subtitle={`${minutesOn(focus.sessions, day)} minutes focused today`}
      />

      <section className={`focus-hero ${run?.phase === 'break' ? 'is-break' : ''}`}>
        <ProgressRing
          value={1 - left / total}
          size={240}
          stroke={12}
          label="Time used in this phase"
        >
          <div className="focus-clock">
            <span className="focus-phase">{run?.phase === 'break' ? 'Break' : 'Focus'}</span>
            <b>{clock(left)}</b>
            {taskTitle && <small>{taskTitle}</small>}
          </div>
        </ProgressRing>

        <div className="focus-controls">
          <button
            type="button"
            className="icon-btn"
            aria-label="Reset"
            onClick={focus.reset}
            disabled={!run}
          >
            <RotateCcw size={20} aria-hidden />
          </button>
          <button
            type="button"
            className="focus-main"
            aria-label={running ? 'Pause' : 'Start'}
            onClick={running ? focus.pause : focus.start}
          >
            {running ? <Pause size={28} aria-hidden /> : <Play size={28} aria-hidden />}
          </button>
          <button
            type="button"
            className="icon-btn"
            aria-label={run?.phase === 'break' ? 'Skip break' : 'Finish now'}
            onClick={() => focus.finishPhase(taskTitle)}
            disabled={!run}
          >
            <SkipForward size={20} aria-hidden />
          </button>
        </div>
      </section>

      <TechniquesCard />

      <Card title="Set up">
        <label className="field">
          Working on
          <select
            value={focus.taskId ?? ''}
            onChange={(e) => focus.setTask(e.target.value || null)}
          >
            <option value="">Nothing in particular</option>
            {openTasks.map((t) => (
              <option key={t.id} value={t.id}>
                {t.title}
              </option>
            ))}
          </select>
        </label>

        <div className="field">
          Rhythm
          <div className="segmented" role="group" aria-label="Rhythm">
            {PRESETS.map(([w, b]) => (
              <button
                key={w}
                type="button"
                aria-pressed={focus.workMins === w && focus.breakMins === b}
                disabled={!!run}
                onClick={() => focus.setLengths(w, b)}
              >
                {w}/{b}
              </button>
            ))}
          </div>
        </div>

        <label className="field check-field" style={{ alignSelf: 'start' }}>
          <input
            type="checkbox"
            checked={focus.sound}
            onChange={(e) => focus.setSound(e.target.checked)}
          />
          Chime when time is up
        </label>

        <FocusSounds />
      </Card>

      <Card title="This week">
        <div
          className="focus-bars"
          role="img"
          aria-label={`Minutes focused each day: ${weekMins.join(', ')}`}
        >
          {week.map((d, i) => (
            <div key={d} className={`focus-bar ${d === day ? 'is-today' : ''}`}>
              <span style={{ height: `${(weekMins[i] / maxMins) * 100}%` }} />
              <small>{parseYmd(d).toLocaleDateString('en-IN', { weekday: 'narrow' })}</small>
            </div>
          ))}
        </div>
      </Card>

      {todaySessions.length > 0 && (
        <Card title="Today’s sessions">
          <ul className="agenda">
            {todaySessions.map((s) => (
              <li key={s.id} className="focus-session">
                <span className="agenda-time">
                  {new Date(s.startedAt).toLocaleTimeString('en-IN', {
                    hour: 'numeric',
                    minute: '2-digit',
                  })}
                </span>
                <span>
                  {s.minutes} min{s.taskTitle && ` · ${s.taskTitle}`}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </>
  );
}

/** Rain, waterfall or white noise while you work. Stops when you leave the page. */
function FocusSounds() {
  const [sound, setSound] = useState<SoundId>('off');
  const [volume, setVol] = useState(0.5);
  useEffect(() => () => playSound('off', 0), []);
  return (
    <div className="field">
      Background sound
      <div className="segmented" role="group" aria-label="Background sound">
        {SOUNDS.map((s) => (
          <button
            key={s.id}
            type="button"
            aria-pressed={sound === s.id}
            onClick={() => {
              setSound(s.id);
              playSound(s.id, volume);
            }}
          >
            {s.label}
          </button>
        ))}
      </div>
      {sound !== 'off' && (
        <input
          type="range"
          min={0.05}
          max={1}
          step={0.05}
          value={volume}
          aria-label="Volume"
          onChange={(e) => {
            setVol(Number(e.target.value));
            setVolume(Number(e.target.value));
          }}
        />
      )}
    </div>
  );
}
