import { Card } from '@/components/Card';
import { ProgressRing } from '@/components/ProgressRing';
import { useHabitsStore } from '@/features/habits/habitsStore';
import { useTasksStore } from '@/features/tasks/tasksStore';
import { useWellbeing } from '@/features/wellbeing/wellbeingStore';
import { addDays, parseYmd, weekStart } from '@/lib/date';
import { dayScore, scoreWord } from './dayScore';

/** Today's score out of 100, with a small ring for every day of this week. */
export function DayScoreCard({ day }: { day: string }) {
  const tasks = useTasksStore((s) => s.tasks);
  const habits = useHabitsStore((s) => s.habits);
  const log = useHabitsStore((s) => s.log);
  const days = useWellbeing((s) => s.days);
  const waterGoal = useWellbeing((s) => s.waterGoal);
  const input = (d: string) => ({ tasks, habits, log, wellbeing: days[d], waterGoal });
  const score = dayScore(input(day), day);
  const start = weekStart(day);
  const week = Array.from({ length: 7 }, (_, i) => addDays(start, i));

  return (
    <Card>
      <div className="score">
        <ProgressRing value={(score ?? 0) / 100} size={92} stroke={9} label="Day score">
          <span className="score-num">
            <b>{score ?? '–'}</b>
            <small>/ 100</small>
          </span>
        </ProgressRing>
        <div className="score-text">
          <span className="hand score-word">{scoreWord(score)}</span>
          <p className="settings-note">Top 3, habits, water and sleep make your day score.</p>
        </div>
      </div>
      <ol className="score-week" aria-label="This week">
        {week.map((d) => {
          const s = d > day ? null : dayScore(input(d), d);
          return (
            <li key={d} className={d === day ? 'is-today' : d > day ? 'is-later' : ''}>
              <ProgressRing value={(s ?? 0) / 100} size={34} stroke={4} label={`${d} score`}>
                <span className="score-mini">{s ?? ''}</span>
              </ProgressRing>
              <span>{parseYmd(d).toLocaleDateString('en-IN', { weekday: 'narrow' })}</span>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}
