import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';
import { today } from '@/lib/date';
import { HabitsPage } from './HabitsPage';
import { useHabitsStore } from './habitsStore';

const renderPage = () =>
  render(
    <MemoryRouter>
      <HabitsPage />
    </MemoryRouter>,
  );

describe('Habits page', () => {
  beforeEach(() => useHabitsStore.setState({ habits: [], log: {} }));

  it('adds a habit from a suggestion and ticks it for today', async () => {
    const user = userEvent.setup();
    renderPage();

    await user.click(screen.getByRole('button', { name: /read 10 pages/i }));
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Add habit' }));

    await user.click(screen.getByRole('checkbox', { name: 'Read 10 pages today' }));
    expect(screen.getByLabelText('1 day streak')).toBeInTheDocument();
    expect(useHabitsStore.getState().log[today()]).toHaveLength(1);
  });
});
