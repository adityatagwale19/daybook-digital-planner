import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';
import { useTasksStore } from '@/features/tasks/tasksStore';
import { today } from '@/lib/date';
import { TodayPage } from './TodayPage';

const renderPage = () =>
  render(
    <MemoryRouter>
      <TodayPage />
    </MemoryRouter>,
  );

describe('Today page', () => {
  beforeEach(() => useTasksStore.setState({ tasks: [] }));

  it('shows progress for today’s tasks', async () => {
    const user = userEvent.setup();
    useTasksStore.getState().addTask({ title: 'One', due: today() });
    useTasksStore.getState().addTask({ title: 'Two', due: today() });
    renderPage();

    expect(screen.getByRole('progressbar', { name: 'Today done' })).toHaveAttribute(
      'aria-valuenow',
      '0',
    );
    await user.click(screen.getByRole('checkbox', { name: /"One"/ }));
    expect(screen.getByRole('progressbar', { name: 'Today done' })).toHaveAttribute(
      'aria-valuenow',
      '50',
    );
  });

  it('moves a task into Top 3 with the star', async () => {
    const user = userEvent.setup();
    useTasksStore.getState().addTask({ title: 'Big thing', due: today() });
    renderPage();

    await user.click(screen.getByRole('button', { name: 'Add "Big thing" to Top 3' }));
    expect(
      screen.getByRole('button', { name: 'Remove "Big thing" from Top 3' }),
    ).toBeInTheDocument();
    expect(useTasksStore.getState().tasks[0].top).toBe(today());
  });
});

describe('Today extras', () => {
  it('pours water and gathers late tasks', async () => {
    const user = userEvent.setup();
    useTasksStore.getState().addTask({ title: 'Old one', due: '2020-01-01' });
    renderPage();
    await user.click(screen.getByRole('button', { name: /pour a glass/i }));
    expect(screen.getByRole('img', { name: /1 of 8 glasses/ })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /move all to today/i }));
    expect(useTasksStore.getState().tasks.find((t) => t.title === 'Old one')?.due).toBe(today());
  });
});
