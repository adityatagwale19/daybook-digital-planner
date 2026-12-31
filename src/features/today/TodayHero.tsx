import { useState } from 'react';
import { Clock, Moon, Sparkles, Sun, Sunrise, Sunset } from 'lucide-react';
import { ProgressRing } from '@/components/ProgressRing';
import { formatTime } from '@/lib/date';
import { dayLog, useWellbeing, type SceneMode } from '@/features/wellbeing/wellbeingStore';
import { NextCountdown } from '@/features/moments/NextCountdown';
import { Sticker } from '@/components/Sticker';
import { Scene } from './Scene';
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
}

/** The top of Today: a living scene, the greeting, today's intention, the day ring and the year so far. */
export function TodayHero({
  greeting,
  day,
  done,
  total,
  habitsPlanned,
  habitsDone,
  cheer,
  upNext,
}: Props) {
  const { sceneMode, setPrefs, days, updateDay } = useWellbeing();
  const [now] = useState(() => new Date());
  const phase: Phase = sceneMode === 'auto' ? phaseOf(now.getHours()) : sceneMode;
  const { day: yd, total: yt } = yearProgress(now);
  const intention = dayLog(days, day).intention;

  return (
    <section className={`hero hero-${phase}`}>
      <div className="hero-scene">
        <Scene phase={phase} buds={habitsPlanned} blooms={habitsDone} />
        <div className="hero-content">
          <div className="hero-top">
            <div>
              <h1>{greeting}</h1>
              <p className="hero-date">
                {now.toLocaleDateString('en-IN', {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long',
                })}
              </p>
            </div>
            <div className="hero-modes" role="group" aria-label="Scene">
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
          <input
            className="hero-intention"
            value={intention}
            maxLength={80}
            placeholder="Today I want to…"
            aria-label="Today's intention"
            onChange={(e) => updateDay(day, { intention: e.target.value })}
          />
        </div>
      </div>

      <div className="hero-glass">
        <div className="hero-glass-main">
          <ProgressRing value={total ? done / total : 0} label="Today done">
            <span className="today-count">
              <b>{total ? Math.round((done / total) * 100) : 0}</b>%
            </span>
          </ProgressRing>
          <div className="hero-glass-text">
            <p className="today-cheer">{cheer}</p>
            {habitsPlanned > 0 && (
              <p className="hero-small">
                🌸 {habitsDone} of {habitsPlanned} habits in bloom
              </p>
            )}
            <NextCountdown />
            {upNext && (
              <p className="hero-small">
                <Clock size={13} aria-hidden /> Up next: {upNext.title} at {formatTime(upNext.time)}
              </p>
            )}
          </div>
        </div>
        <p className="hero-thought">
          <Sticker name="sparkle" size={26} />
          {thoughtFor(now)}
        </p>
        <div className="hero-year" title={`${yt - yd} days left in ${now.getFullYear()}`}>
          <span>
            Day {yd} of {yt}
          </span>
          <div
            className="hero-year-bar"
            role="progressbar"
            aria-label="Year so far"
            aria-valuenow={Math.round((yd / yt) * 100)}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <i style={{ width: `${(yd / yt) * 100}%` }} />
          </div>
          <span>{yt - yd} left</span>
        </div>
      </div>
    </section>
  );
}
