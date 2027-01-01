import { beforeEach, describe, expect, it } from 'vitest';
import { useMoneyStore } from '@/features/money/moneyStore';
import { useTasksStore } from '@/features/tasks/tasksStore';
import { useEventsStore } from '@/features/calendar/eventsStore';
import { useBirthdays } from '@/features/calendar/special/special';
import { buildIcs } from '@/lib/files/files';
import {
  importCalendar,
  importTasks,
  importTransactions,
  readCards,
  readItems,
  toYmd,
} from './pageFiles';

describe('page imports', () => {
  beforeEach(() => {
    useTasksStore.setState({ tasks: [] });
    useEventsStore.setState({ events: [] });
    useBirthdays.setState({ items: [] });
    useMoneyStore.setState({ transactions: [] });
  });

  it('reads Indian and ISO dates', () => {
    expect(toYmd('31/01/2027')).toBe('2027-01-31');
    expect(toYmd('2027-1-5')).toBe('2027-01-05');
    expect(toYmd('hello')).toBeNull();
  });

  it('imports tasks from a CSV or a plain list', () => {
    expect(importTasks('Title,Due,Done\nPay rent,05/01/2027,no\nCall bank,,yes')).toBe(
      'Added 2 tasks.',
    );
    const [rent, bank] = useTasksStore.getState().tasks;
    expect(rent).toMatchObject({ title: 'Pay rent', due: '2027-01-05', done: false });
    expect(bank.done).toBe(true);
    importTasks('- Buy milk\n- [ ] Book tickets');
    expect(useTasksStore.getState().tasks.map((t) => t.title)).toContain('Book tickets');
  });

  it('imports calendar files, turning yearly birthdays into birthdays', () => {
    const ics = buildIcs([
      {
        uid: 'a',
        title: 'Standup',
        date: '2027-01-04',
        time: '09:30',
        durationMins: 15,
        rrule: 'FREQ=WEEKLY;BYDAY=MO,WE',
      },
      {
        uid: 'b',
        title: 'Riya birthday',
        date: '1995-06-10',
        time: null,
        durationMins: 0,
        rrule: 'FREQ=YEARLY',
      },
    ]);
    expect(importCalendar(ics)).toBe('Added 1 event and 1 birthday.');
    expect(useEventsStore.getState().events[0].repeat).toMatchObject({
      freq: 'weekly',
      days: [1, 3],
    });
    expect(useBirthdays.getState().items[0]).toMatchObject({ name: 'Riya', md: '06-10' });
    // Importing again adds nothing twice
    expect(importCalendar(ics)).toBe('Added 0 events.');
  });

  it('imports a bank statement with debit and credit columns', () => {
    const msg = importTransactions(
      'Date,Narration,Debit,Credit\n02/01/2027,Swiggy,"1,250",\n03/01/2027,Salary,,50000',
    );
    expect(msg).toContain('Added 2');
    const [a, b] = useMoneyStore.getState().transactions;
    expect(a).toMatchObject({ type: 'exp', amount: 1250, note: 'Swiggy', date: '2027-01-02' });
    expect(b).toMatchObject({ type: 'inc', amount: 50000 });
  });

  it('reads flashcards and list items', () => {
    expect(readCards('Question,Answer\nH2O,Water')).toEqual([{ q: 'H2O', a: 'Water' }]);
    expect(readItems('🛒 Groceries\n\n- [x] Milk\n- [ ] Eggs')).toEqual([
      { text: 'Milk', done: true },
      { text: 'Eggs', done: false },
    ]);
  });
});
