import { addDays, today } from '@/lib/date';
import { useBooks } from '@/features/books/booksStore';
import { useEventsStore } from '@/features/calendar/eventsStore';
import { useDiaryStore, type Mood } from '@/features/diary/diaryStore';
import { useGoalsStore } from '@/features/goals/goalsStore';
import { useHabitsStore } from '@/features/habits/habitsStore';
import { useCountdowns } from '@/features/moments/momentsStore';
import { useMoneyStore } from '@/features/money/moneyStore';
import { useNotesStore } from '@/features/notes/notesStore';
import { useTasksStore } from '@/features/tasks/tasksStore';
import { useVisionStore } from '@/features/vision/visionStore';
import { useYearStore } from '@/features/year/yearStore';
import { useWellbeing } from '@/features/wellbeing/wellbeingStore';

/**
 * Fills Daycraft with a believable two weeks of life, so a new person can see what every page
 * looks like before typing anything. Everything can be deleted like normal data.
 */
export function addSampleData(day = today()) {
  const tasks = useTasksStore.getState();
  [
    { title: 'Finish the project review', due: day, time: '11:00', priority: 1 as const },
    { title: 'Call Aai', due: day, time: '20:00', priority: 3 as const },
    { title: 'Pay the electricity bill', due: day, priority: 2 as const },
    { title: 'Book train tickets to Goa', due: addDays(day, 1), priority: 2 as const },
    { title: 'Buy a birthday gift for Riya', due: addDays(day, 3), priority: 3 as const },
    { title: 'Renew bike insurance', due: addDays(day, -2), priority: 2 as const },
  ].forEach((t) => tasks.addTask(t));
  const first = useTasksStore.getState().tasks.find((t) => t.title === 'Finish the project review');
  if (first) tasks.toggleTop(first.id);

  const habits = useHabitsStore.getState();
  const created = addDays(day, -20);
  const made = [
    { name: 'Drink 8 glasses', icon: '💧' },
    { name: 'Read 10 pages', icon: '📚' },
    { name: 'Walk 30 min', icon: '🚶' },
    { name: 'Meditate', icon: '🧘' },
    { name: 'No phone in bed', icon: '📵' },
  ].map((h) => habits.addHabit({ ...h, days: [0, 1, 2, 3, 4, 5, 6], created }));
  const log: Record<string, string[]> = {};
  for (let i = 1; i <= 14; i++) {
    const d = addDays(day, -i);
    // Most days most habits, with a few honest misses.
    log[d] = made.filter((_, k) => (i * 7 + k * 3) % 5 !== 0).map((h) => h.id);
  }
  log[day] = made.slice(0, 2).map((h) => h.id);
  useHabitsStore.setState({ log: { ...useHabitsStore.getState().log, ...log } });

  const events = useEventsStore.getState();
  events.addEvent({ title: 'Team stand-up', date: day, time: '10:00', durationMins: 30 });
  events.addEvent({ title: 'Lunch with Kabir', date: day, time: '13:30' });
  events.addEvent({ title: 'Yoga class', date: addDays(day, 1), time: '07:00' });
  events.addEvent({ title: 'Riya’s birthday', date: addDays(day, 3) });

  const money = useMoneyStore.getState();
  [
    { type: 'inc' as const, amount: 85000, category: 'other', note: 'Salary', offset: -1 },
    { type: 'exp' as const, amount: 18000, category: 'bills', note: 'Rent', offset: -1 },
    { type: 'exp' as const, amount: 640, category: 'food', note: 'Groceries', offset: 0 },
    { type: 'exp' as const, amount: 320, category: 'food', note: 'Chai and snacks', offset: -2 },
    { type: 'exp' as const, amount: 1499, category: 'shopping', note: 'Running shoes', offset: -3 },
    { type: 'exp' as const, amount: 260, category: 'transport', note: 'Auto', offset: -1 },
    { type: 'exp' as const, amount: 899, category: 'fun', note: 'Movie night', offset: -4 },
  ].forEach(({ offset, ...t }) =>
    money.saveTransaction({ ...t, date: addDays(day, offset), pay: 'upi' }),
  );

  useGoalsStore.getState().saveGoal({
    title: 'Run a 10 km race',
    why: 'Feel strong and full of energy',
    area: 'Health',
    due: addDays(day, 90),
    status: 'active',
    milestones: [
      { id: 'm1', title: 'Run 3 km without stopping', done: true },
      { id: 'm2', title: 'Run 5 km', done: true },
      { id: 'm3', title: 'Run 8 km', done: false },
      { id: 'm4', title: 'Sign up for the race', done: false },
    ],
  });
  useGoalsStore.getState().saveGoal({
    title: 'Save ₹1 lakh for a trip',
    why: 'A family holiday in the mountains',
    area: 'Money',
    due: addDays(day, 180),
    status: 'active',
    milestones: [
      { id: 'm1', title: 'Open a separate savings account', done: true },
      { id: 'm2', title: 'Save ₹25,000', done: false },
      { id: 'm3', title: 'Save ₹50,000', done: false },
    ],
  });

  const diary = useDiaryStore.getState();
  const moods: Mood[] = [4, 3, 3, 4, 2, 3, 4, 4, 3, 1, 3, 4, 3, 4];
  moods.forEach((m, i) => diary.updateEntry(addDays(day, -i - 1), { mood: m }));
  diary.updateEntry(addDays(day, -1), {
    text: 'Long walk by the lake in the evening. Felt calm for the first time this week.',
  });

  const wb = useWellbeing.getState();
  const sleep = [7.5, 6, 8, 7, 5.5, 7, 8];
  sleep.forEach((h, i) => wb.updateDay(addDays(day, -i - 1), { sleep: h, water: 5 + (i % 4) }));
  wb.updateDay(day, { water: 3, intention: 'Finish strong and enjoy the evening' });

  useNotesStore
    .getState()
    .addNote({ title: 'Goa trip ideas', body: 'Beach shacks, sunset at Chapora, rent a scooter.' });
  useBooks.getState().save({
    id: '',
    title: 'Atomic Habits',
    author: 'James Clear',
    status: 'reading',
    pages: 320,
    page: 140,
    rating: 0,
    finished: null,
    note: '',
    color: '#C2553F',
    created: Date.now(),
  });
  useCountdowns.getState().save({ id: '', title: 'Goa trip', date: addDays(day, 12), emoji: '🏖️' });

  const vision = useVisionStore.getState();
  (
    [
      ['Buy a piece of land', 'Money'],
      ['Design my dream studio', 'Career'],
      ['Host 12 dinners for people I love', 'Family'],
      ['Publish my book', 'Personal'],
      ['Trek to Kedarkantha', 'Health'],
      ['Learn to play the guitar', 'Learning'],
    ] as const
  ).forEach(([text, area]) => vision.addWords(text, area));

  const next = new Date(day).getFullYear() + (new Date(day).getMonth() === 11 ? 1 : 0);
  useYearStore.getState().updateYear(next, { word: 'Glow' });
}
