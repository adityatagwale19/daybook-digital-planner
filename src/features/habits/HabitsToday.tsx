import { Link } from 'react-router';
import { Check, Flame } from 'lucide-react';
import { Card } from '@/components/Card';
import { today } from '@/lib/date';
import { useHabitsStore } from './habitsStore';
import { currentStreak, isDone, isPlanned } from './streaks';
import { useWellbeing } from '@/features/wellbeing/wellbeingStore';
import './HabitsPage.css';
import { celebrateHabit } from '@/features/celebrate/cheers';

/** Today's planned habits as tappable chips, for the Today page. */
export function HabitsToday() {
  const habits = useHabitsStore((s) => s.habits);
  const log = useHabitsStore((s) => s.log);
  const toggleHabit = useHabitsStore((s) => s.toggleHabit);
  const restPasses = useWellbeing((s) => s.restPasses);
  const day = today();
  const planned = habits.filter((h) => !h.archived && isPlanned(h, day));

  if (habits.length === 0) {
    return (
      <Card title="Habits">
        <p className="today-empty">
          No habits yet.{' '}
          <Link to="/habits" className="link-btn">
            Add one
          </Link>
        </p>
      </Card>
    );
  }

  return (
    <Card title={`Habits · ${planned.filter((h) => isDone(log, h, day)).length}/${planned.length}`}>
      <div className="habit-chips">
        {planned.map((h) => {
          const done = isDone(log, h, day);
          return (
            <button
              key={h.id}
              type="button"
              role="checkbox"
              aria-checked={done}
              className={`habit-chip ${done ? 'is-done' : ''}`}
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
              <span aria-hidden>{done ? <Check size={16} strokeWidth={3} /> : h.icon}</span>
              {h.name}
              <small>
                <Flame size={12} aria-hidden /> {currentStreak(h, log, day, restPasses)}
              </small>
            </button>
          );
        })}
        {planned.length === 0 && <p className="today-empty">A rest day for your habits.</p>}
      </div>
    </Card>
  );
}
