import { useState } from 'react';
import { Clock, Moon, Sparkles, Sun, Sunrise, Sunset } from 'lucide-react';
import { ProgressRing } from '@/components/ProgressRing';
import { formatTime } from '@/lib/date';
import { dayLog, useWellbeing, type SceneMode } from '@/features/wellbeing/wellbeingStore';
import { NextCountdown } from '@/features/moments/NextCountdown';
import { useYearStore } from '@/features/year/yearStore';
import { DaySky } from './DaySky';
import { thoughtFor } from './thoughts';
import { phaseOf, yearProgress, type Phase } from './scene';

const MODES: { id: SceneMode; label: string; icon: typeof Sun }[] = [
  { id: 'auto', label: 'Follow the time', icon: Sparkles },
  { id: 'dawn', label: 'Dawn', icon: Sunrise },
  { id: 'day', label: 'Day', icon: Sun },
  { id: 'dusk', label: 'Dusk', icon: Sunset },
  { id: 'night', label: 'Night', icon: Moon },
];

interface Props {
  greeting: string;
  day: string;
  done: number;
  total: number;
  habitsPlanned: number;
  habitsDone: number;
  cheer: string;
  upNext?: { title: string; time: string };
  /** The first unfinished task for today, Top 3 first. */
  nextTask?: string;
}

/**
 * The top of Today: the Daycraft sunrise following the time of day, a greeting, how far through
 * the year you are, the one thing to do next and a line to carry through the day.
 */
export function TodayHero({
  greeting,
  day,
  done,
  total,
  habitsPlanned,
  habitsDone,
  cheer,
  upNext,
  nextTask,
}: Props) {
  const { sceneMode, setPrefs, days, updateDay } = useWellbeing();
  const [now] = useState(() => new Date());
  const phase: Phase = sceneMode === 'auto' ? phaseOf(now.getHours()) : sceneMode;
  const { day: yd, total: yt } = yearProgress(now);
  const intention = dayLog(days, day).intention;
  // In December the screen already looks ahead to the coming year.
  const december = now.getMonth() === 11;
  const year = december ? now.getFullYear() + 1 : now.getFullYear();
  const word = useYearStore((s) => s.years[year]?.word?.trim());
  const daysToGo = Math.ceil((new Date(year, 0, 1).getTime() - now.getTime()) / 86_400_000);

  return (
    <section className={`hero cinema hero-${phase}`}>
      <div className="hero-inner">
        <div className="hero-top">
          <p className="hero-date">
            {now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
          </p>
          <div className="hero-modes" role="group" aria-label="Time of day look">
            {MODES.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                aria-label={label}
                title={label}
                aria-pressed={sceneMode === id}
                onClick={() => setPrefs({ sceneMode: id })}
              >
                <Icon size={14} aria-hidden />
              </button>
            ))}
          </div>
        </div>

        <div className="hero-title">
          <h1>{greeting}.</h1>
          <div className="hero-year" aria-hidden>
            <span style={{ width: `${december ? 100 : Math.max(1, (yd / yt) * 100)}%` }} />
          </div>
          <p className="hero-meta">
            {december
              ? `${daysToGo} day${daysToGo === 1 ? '' : 's'} until ${year} begins`
              : `Day ${yd} of ${yt} · ${yt - yd} to go`}
            {word && (
              <>
                {' · '}Today’s word: <b>{word}</b>
              </>
            )}
          </p>
        </div>

        <div className="hero-next">
          <ProgressRing value={total ? done / total : 0} size={58} stroke={6} label="Today done">
            <span className="hero-ring">
              {done}/{total}
            </span>
          </ProgressRing>
          <div className="hero-next-text">
            <span className="hero-kicker">{nextTask ? 'Do this next' : 'Today'}</span>
            <b>{nextTask ?? cheer}</b>
            <span className="hero-small">
              {upNext && upNext.title !== nextTask ? (
                <>
                  <Clock size={12} aria-hidden /> {upNext.title} at {formatTime(upNext.time)}
                </>
              ) : habitsPlanned > 0 ? (
                `${habitsDone} of ${habitsPlanned} habits done`
              ) : (
                cheer
              )}
            </span>
            <NextCountdown />
          </div>
        </div>

        <DaySky phase={phase} />

        <figure className="hero-quote">
          <blockquote>{thoughtFor(now)}</blockquote>
        </figure>

        <input
          className="hero-intention"
          value={intention}
          maxLength={80}
          placeholder="Today I want to…"
          aria-label="Today's intention"
          onChange={(e) => updateDay(day, { intention: e.target.value })}
        />
      </div>
    </section>
  );
}
