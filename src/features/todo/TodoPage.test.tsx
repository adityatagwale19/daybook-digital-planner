import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';
import { useTasksStore } from '@/features/tasks/tasksStore';
import { TodoPage } from './TodoPage';

const renderPage = () =>
  render(
    <MemoryRouter>
      <TodoPage />
    </MemoryRouter>,
  );

describe('To-do page', () => {
  beforeEach(() => useTasksStore.setState({ tasks: [] }));

  it('adds a task for today and ticks it off', async () => {
    const user = userEvent.setup();
    renderPage();

    await user.type(screen.getByLabelText('Add a task'), 'Pay electricity bill{Enter}');
    expect(screen.getByText('Pay electricity bill')).toBeInTheDocument();
    expect(screen.getByText('Today · 1')).toBeInTheDocument();

    await user.click(screen.getByRole('checkbox', { name: /pay electricity bill/i }));
    expect(screen.getByText('Done · 1')).toBeInTheDocument();
  });

  it('edits a task in the sheet', async () => {
    const user = userEvent.setup();
    useTasksStore.getState().addTask({ title: 'Draft' });
    renderPage();

    await user.click(screen.getByText('Draft'));
    const dialog = screen.getByRole('dialog', { name: 'Edit task' });
    const title = within(dialog).getByLabelText('Task');
    await user.clear(title);
    await user.type(title, 'Final');
    await user.click(within(dialog).getByRole('button', { name: 'High' }));
    await user.click(within(dialog).getByRole('button', { name: 'Save' }));

    expect(useTasksStore.getState().tasks[0]).toMatchObject({ title: 'Final', priority: 1 });
  });
});

describe('board view', () => {
  beforeEach(() => useTasksStore.setState({ tasks: [] }));

  it('moves a card to Doing and then Done with the arrows', async () => {
    const user = userEvent.setup();
    useTasksStore.getState().addTask({ title: 'Write report' });
    render(
      <MemoryRouter initialEntries={['/todo?view=board']}>
        <TodoPage />
      </MemoryRouter>,
    );

    await user.click(screen.getByRole('button', { name: 'Move "Write report" to Doing' }));
    expect(useTasksStore.getState().tasks[0].status).toBe('doing');

    await user.click(screen.getByRole('button', { name: 'Move "Write report" to Done' }));
    expect(useTasksStore.getState().tasks[0].done).toBe(true);
  });
});

describe('quick add', () => {
  beforeEach(() => useTasksStore.setState({ tasks: [] }));

  it('reads the date, time and tag from plain words', async () => {
    const user = userEvent.setup();
    renderPage();
    await user.type(screen.getByLabelText('Add a task'), 'Call Mom tomorrow 6pm #family');
    expect(screen.getByText('Tomorrow')).toBeInTheDocument();
    await user.keyboard('{Enter}');

    expect(useTasksStore.getState().tasks[0]).toMatchObject({
      title: 'Call Mom',
      time: '18:00',
      tag: 'family',
    });
  });

  it('opens a new task from the + menu link', () => {
    render(
      <MemoryRouter initialEntries={['/todo?new=task']}>
        <TodoPage />
      </MemoryRouter>,
    );
    expect(screen.getByRole('dialog', { name: 'New task' })).toBeInTheDocument();
  });
});
