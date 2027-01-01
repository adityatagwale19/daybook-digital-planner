import { useState } from 'react';
import { Card } from '@/components/Card';
import { useHabitsStore } from './habitsStore';

/*
 * Ready-made routines. Each one adds a few small habits already stacked in order,
 * so each habit is the cue for the next one.
 */
const TEMPLATES: { name: string; emoji: string; habits: [string, string, string?][] }[] = [
  {
    name: 'Morning routine',
    emoji: '🌅',
    habits: [
      ['Drink a glass of water', '💧', 'wake up'],
      ['Stretch for 5 minutes', '🧘', 'drink my water'],
      ['Plan my Top 3', '📝', 'finish stretching'],
    ],
  },
  {
    name: 'Study day',
    emoji: '📚',
    habits: [
      ['Revise for 30 minutes', '📖', 'sit at my desk'],
      ['Solve 10 practice questions', '✏️', 'finish revising'],
      ['Teach one idea out loud', '🗣️', 'finish my questions'],
    ],
  },
  {
    name: 'Fitness starter',
    emoji: '💪',
    habits: [
      ['Walk 30 minutes', '🚶', 'finish lunch'],
      ['10 push-ups', '💪', 'change after work'],
      ['Sleep by 11 pm', '😴', 'put my phone on charge'],
    ],
  },
  {
    name: 'Calm evening',
    emoji: '🌙',
    habits: [
      ['Phone away at 10 pm', '📵', 'finish dinner'],
      ['Read a few pages', '📕', 'put my phone away'],
      ['Write one line in my diary', '✍️', 'close my book'],
    ],
  },
];

export function HabitTemplates() {
  const habits = useHabitsStore((s) => s.habits);
  const addHabit = useHabitsStore((s) => s.addHabit);
  const [open, setOpen] = useState(habits.length < 3);
  const have = (name: string) => habits.some((h) => h.name === name && !h.archived);

  if (!open)
    return (
      <button type="button" className="link-btn habit-templates-open" onClick={() => setOpen(true)}>
        Add a ready-made routine
      </button>
    );
  return (
    <Card title="Start from a routine">
      <p className="settings-note">Each habit follows the one before it, so one starts the next.</p>
      <div className="templates">
        {TEMPLATES.map((t) => {
          const added = t.habits.every(([n]) => have(n));
          return (
            <button
              key={t.name}
              type="button"
              className="template"
              disabled={added}
              onClick={() =>
                t.habits.forEach(([name, icon, after]) => {
                  if (!have(name)) addHabit({ name, icon, after });
                })
              }
            >
              <b>
                {t.emoji} {t.name}
              </b>
              <small>{added ? 'Added' : t.habits.map(([n]) => n).join(' → ')}</small>
            </button>
          );
        })}
      </div>
      <button type="button" className="link-btn" onClick={() => setOpen(false)}>
        Hide
      </button>
    </Card>
  );
}
