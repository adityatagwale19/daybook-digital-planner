import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';
import { today } from '@/lib/date';
import { CalendarPage } from './CalendarPage';
import { useEventsStore } from './eventsStore';

const renderAt = (url = '/calendar') =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <CalendarPage />
    </MemoryRouter>,
  );

describe('Calendar page', () => {
  beforeEach(() => useEventsStore.setState({ events: [] }));

  it('creates an event by tapping an hour', async () => {
    const user = userEvent.setup();
    renderAt();

    await user.click(screen.getByRole('button', { name: 'New event at 10 am' }));
    const dialog = screen.getByRole('dialog', { name: 'New event' });
    await user.type(within(dialog).getByLabelText('Title'), 'Design review');
    await user.click(within(dialog).getByRole('button', { name: 'Add event' }));

    expect(useEventsStore.getState().events[0]).toMatchObject({
      title: 'Design review',
      date: today(),
      time: '10:00',
    });
    expect(screen.getByText('Design review')).toBeInTheDocument();
  });

  it('shows events in the month view', () => {
    useEventsStore.getState().addEvent({ title: 'Dinner', date: today(), time: '20:00' });
    renderAt('/calendar?view=month');
    expect(screen.getByRole('grid', { name: 'Month' })).toBeInTheDocument();
    expect(screen.getByText('Dinner')).toBeInTheDocument();
  });

  it('opens a new event from the + menu link', () => {
    renderAt('/calendar?new=event');
    expect(screen.getByRole('dialog', { name: 'New event' })).toBeInTheDocument();
  });
});
