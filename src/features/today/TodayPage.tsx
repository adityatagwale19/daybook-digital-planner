import { useState } from 'react';
import { BreakFreeToday } from '@/features/breakfree/BreakFreeToday';
import { Link } from 'react-router';
import { Star } from 'lucide-react';
import { Card } from '@/components/Card';
import { HabitsToday } from '@/features/habits/HabitsToday';
import { useHabitsStore } from '@/features/habits/habitsStore';
import { isDone, isPlanned } from '@/features/habits/streaks';
import { CheckInCard, WaterCard } from '@/features/wellbeing/WellbeingToday';
import { LateTasks } from './LateTasks';
import { ReviewToday } from '@/features/review/ReviewToday';
import { TodayHero } from './TodayHero';
import { DayScoreCard } from './DayScoreCard';
import { RitualCard } from './Rituals';
import { MoneyToday } from '@/features/money/MoneyToday';
import { tasksForDay } from '@/features/tasks/selectors';
import { useTasksStore } from '@/features/tasks/tasksStore';
import { TOP_LIMIT, type Task } from '@/features/tasks/types';
import { TaskEditor } from '@/features/todo/TaskEditor';
import { QuickAdd } from '@/features/todo/QuickAdd';
import { TaskItem } from '@/features/todo/TaskItem';
import { today } from '@/lib/date';
import { useAppStore } from '@/store';
import './TodayPage.css';

function greeting(hour: number): string {
  if (hour < 5) return 'Still up';
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function cheer(done: number, total: number): string {
  if (total === 0) return 'A clear day. Add what matters most.';
  if (done === total) return 'Everything done. Enjoy the rest of your day.';
  if (done === 0) return 'Start with the first small thing.';
  return `${total - done} to go. One thing at a time.`;
}

export function TodayPage() {
  const name = useAppStore((s) => s.profile.name);
  const tasks = useTasksStore((s) => s.tasks);
  const toggleTop = useTasksStore((s) => s.toggleTop);
  const habits = useHabitsStore((s) => s.habits);
  const habitLog = useHabitsStore((s) => s.log);

  const [editing, setEditing] = useState<Task | null>(null);
  const [notice, setNotice] = useState('');

  const now = new Date();
  const day = today();
  const { top, due, doneToday, total } = tasksForDay(tasks, day);
  const nowHm = now.toTimeString().slice(0, 5);
  const upNext = [...top, ...due]
    .filter((t) => !t.done && t.time && t.time >= nowHm)
    .sort((a, b) => a.time!.localeCompare(b.time!))[0];

  const planned = habits.filter((h) => !h.archived && isPlanned(h, day));
  const habitsDone = planned.filter((h) => isDone(habitLog, h, day)).length;
  const allDone = doneToday + habitsDone;
  const allTotal = total + planned.length;

  const onToggleTop = (task: Task) => {
    const ok = toggleTop(task.id);
    setNotice(ok ? '' : `Top 3 is full. Remove one first.`);
  };

  return (
    <>
      <TodayHero
        greeting={`${greeting(now.getHours())}${name ? `, ${name}` : ''}`}
        day={day}
        done={allDone}
        total={allTotal}
        habitsPlanned={planned.length}
        habitsDone={habitsDone}
        cheer={cheer(allDone, allTotal)}
        upNext={upNext ? { title: upNext.title, time: upNext.time! } : undefined}
        nextTask={[...top, ...due].find((t) => !t.done)?.title}
      />

      <DayScoreCard day={day} />
      <RitualCard day={day} />
      <LateTasks day={day} />
      <ReviewToday day={day} />

      <Card title={`Top ${TOP_LIMIT}`}>
        {top.length === 0 ? (
          <p className="today-empty">
            <Star size={16} aria-hidden /> Tap the star on a task to make it one of today’s three
            most important.
          </p>
        ) : (
          <ul className="task-list">
            {top.map((t) => (
              <TaskItem
                key={t.id}
                task={t}
                onOpen={setEditing}
                onToggleTop={onToggleTop}
                hideDate
              />
            ))}
          </ul>
        )}
        {notice && (
          <p className="today-notice" role="status">
            {notice}
          </p>
        )}
      </Card>

      <Card title="Today’s tasks">
        <QuickAdd />
        {due.length === 0 ? (
          <p className="today-empty">Nothing else due today.</p>
        ) : (
          <ul className="task-list">
            {due.map((t) => (
              <TaskItem
                key={t.id}
                task={t}
                onOpen={setEditing}
                onToggleTop={onToggleTop}
                hideDate={t.due === day}
              />
            ))}
          </ul>
        )}
        <Link to="/todo" className="link-btn">
          All tasks
        </Link>
      </Card>

      <HabitsToday />
      <div className="today-pair">
        <WaterCard day={day} />
        <CheckInCard day={day} />
      </div>
      <MoneyToday />
      <BreakFreeToday />

      <TaskEditor open={editing !== null} task={editing} onClose={() => setEditing(null)} />
    </>
  );
}
