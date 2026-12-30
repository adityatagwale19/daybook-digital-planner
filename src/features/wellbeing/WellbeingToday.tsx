import { Minus, Plus } from 'lucide-react';
import { Card } from '@/components/Card';
import { MOODS, useDiaryStore } from '@/features/diary/diaryStore';
import { dayLog, ENERGY, useWellbeing } from './wellbeingStore';
import './Wellbeing.css';

/** Water glass that fills as you tap. */
export function WaterCard({ day }: { day: string }) {
  const { days, waterGoal, updateDay } = useWellbeing();
  const water = dayLog(days, day).water;
  const level = Math.min(1, water / waterGoal);
  const set = (n: number) => updateDay(day, { water: Math.max(0, Math.min(30, n)) });

  return (
    <Card title="Water">
      <div className="water">
        <svg
          viewBox="0 0 60 80"
          className="glass"
          role="img"
          aria-label={`${water} of ${waterGoal} glasses`}
        >
          <defs>
            <clipPath id="glass-shape">
              <path d="M8 4 H52 L46 76 H14 Z" />
            </clipPath>
          </defs>
          <g clipPath="url(#glass-shape)">
            <rect x="0" y="0" width="60" height="80" className="glass-air" />
            <g className="glass-water" style={{ transform: `translateY(${(1 - level) * 72}px)` }}>
              <path d="M0 6 Q15 2 30 6 T60 6 V90 H0Z" className="wave" />
            </g>
          </g>
          <path d="M8 4 H52 L46 76 H14 Z" className="glass-edge" />
        </svg>
        <div className="water-info">
          <b>
            {water} <small>of {waterGoal} glasses</small>
          </b>
          <span>{water >= waterGoal ? 'Goal reached. Nice!' : `${waterGoal - water} to go`}</span>
          <div className="row">
            <button
              type="button"
              className="icon-btn"
              aria-label="Remove a glass"
              disabled={water === 0}
              onClick={() => set(water - 1)}
            >
              <Minus size={16} />
            </button>
            <button type="button" className="btn" onClick={() => set(water + 1)}>
              <Plus size={16} aria-hidden /> Pour a glass
            </button>
          </div>
        </div>
      </div>
    </Card>
  );
}

/** Quick mood and energy check-in. Mood is the diary's mood, so it also colours Year in Pixels. */
export function CheckInCard({ day }: { day: string }) {
  const entry = useDiaryStore((s) => s.entries[day]);
  const updateEntry = useDiaryStore((s) => s.updateEntry);
  const { days, updateDay } = useWellbeing();
  const { energy, sleep } = dayLog(days, day);

  return (
    <Card title="How are you today?">
      <div className="checkin-row" role="group" aria-label="Mood">
        {MOODS.map((m) => (
          <button
            key={m.value}
            type="button"
            className="mood-pick"
            aria-pressed={entry?.mood === m.value}
            onClick={() => updateEntry(day, { mood: entry?.mood === m.value ? null : m.value })}
          >
            <span aria-hidden>{m.emoji}</span>
            {m.label}
          </button>
        ))}
      </div>
      <p className="checkin-label">Energy {energy ? `· ${ENERGY[energy - 1]}` : ''}</p>
      <div className="energy" role="group" aria-label="Energy">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            aria-label={`Energy ${n}: ${ENERGY[n - 1]}`}
            aria-pressed={energy === n}
            className={energy && n <= energy ? 'on' : ''}
            onClick={() => updateDay(day, { energy: energy === n ? null : n })}
          >
            {n}
          </button>
        ))}
      </div>
      <label className="sleep-row">
        <span>Slept</span>
        <input
          type="number"
          min={0}
          max={16}
          step={0.5}
          inputMode="decimal"
          value={sleep ?? ''}
          placeholder="7.5"
          aria-label="Hours slept last night"
          onChange={(e) =>
            updateDay(day, {
              sleep:
                e.target.value === '' ? null : Math.min(16, Math.max(0, Number(e.target.value))),
            })
          }
        />
        <span>hours</span>
      </label>
    </Card>
  );
}
