import { useState, type FormEvent } from 'react';
import { Sheet } from '@/components/Sheet';
import { useHabitsStore } from './habitsStore';
import { HABIT_ICONS, HABIT_SUGGESTIONS, type Habit } from './types';

const DAY_CHIPS = [
  { d: 1, label: 'M' },
  { d: 2, label: 'T' },
  { d: 3, label: 'W' },
  { d: 4, label: 'T' },
  { d: 5, label: 'F' },
  { d: 6, label: 'S' },
  { d: 0, label: 'S' },
];
const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

interface Props {
  open: boolean;
  habit: Habit | null;
  /** Prefill for a new habit, e.g. from a suggestion. */
  preset?: { name: string; icon: string } | null;
  onClose: () => void;
}

export function HabitEditor({ open, habit, preset, onClose }: Props) {
  return (
    <Sheet open={open} title={habit ? 'Edit habit' : 'New habit'} onClose={onClose}>
      <HabitForm
        key={habit?.id ?? preset?.name ?? 'new'}
        habit={habit}
        preset={preset}
        onDone={onClose}
      />
    </Sheet>
  );
}

function HabitForm({
  habit,
  preset,
  onDone,
}: {
  habit: Habit | null;
  preset?: Props['preset'];
  onDone: () => void;
}) {
  const { addHabit, updateHabit, removeHabit } = useHabitsStore.getState();
  const [name, setName] = useState(habit?.name ?? preset?.name ?? '');
  const [icon, setIcon] = useState(habit?.icon ?? preset?.icon ?? HABIT_ICONS[0]);
  const [days, setDays] = useState<number[]>(habit?.days ?? [0, 1, 2, 3, 4, 5, 6]);
  const [after, setAfter] = useState(habit?.after ?? '');

  const toggleDay = (d: number) =>
    setDays((cur) => (cur.includes(d) ? cur.filter((x) => x !== d) : [...cur, d]));

  const save = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || days.length === 0) return;
    const cue = after.trim() || undefined;
    if (habit) updateHabit(habit.id, { name: name.trim(), icon, days, after: cue });
    else addHabit({ name, icon, days, after: cue });
    onDone();
  };

  return (
    <form onSubmit={save}>
      {!habit && !preset && (
        <div className="suggestions" style={{ marginBottom: 12 }} aria-label="Ideas">
          {HABIT_SUGGESTIONS.map((sug) => (
            <button
              key={sug.name}
              type="button"
              className="chip"
              onClick={() => {
                setName(sug.name);
                setIcon(sug.icon);
              }}
            >
              {sug.icon} {sug.name}
            </button>
          ))}
        </div>
      )}
      <label className="field">
        Habit
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Read 10 pages"
          autoFocus
          required
        />
      </label>

      <label className="field">
        After I…{' '}
        <small className="settings-note">(optional: stack it on something you already do)</small>
        <input
          value={after}
          maxLength={60}
          onChange={(e) => setAfter(e.target.value)}
          placeholder="pour my morning tea"
        />
      </label>

      <div className="field">
        Icon
        <div className="icon-grid" role="radiogroup" aria-label="Icon">
          {HABIT_ICONS.map((i) => (
            <button
              key={i}
              type="button"
              role="radio"
              aria-checked={icon === i}
              className="icon-pick"
              onClick={() => setIcon(i)}
            >
              {i}
            </button>
          ))}
        </div>
      </div>

      <div className="field">
        Days
        <div className="day-chips" role="group" aria-label="Days">
          {DAY_CHIPS.map(({ d, label }) => (
            <button
              key={d}
              type="button"
              className="chip"
              aria-pressed={days.includes(d)}
              aria-label={DAY_NAMES[d]}
              onClick={() => toggleDay(d)}
            >
              {label}
            </button>
          ))}
        </div>
        {days.length === 0 && <small className="field-error">Pick at least one day.</small>}
      </div>

      <div className="row" style={{ justifyContent: 'space-between', marginTop: 8 }}>
        <button type="submit" className="btn">
          {habit ? 'Save' : 'Add habit'}
        </button>
        {habit && (
          <div className="row">
            <button
              type="button"
              className="btn ghost"
              onClick={() => {
                updateHabit(habit.id, { archived: !habit.archived });
                onDone();
              }}
            >
              {habit.archived ? 'Bring back' : 'Pause'}
            </button>
            <button
              type="button"
              className="btn danger"
              onClick={() => {
                removeHabit(habit.id);
                onDone();
              }}
            >
              Delete
            </button>
          </div>
        )}
      </div>
    </form>
  );
}
