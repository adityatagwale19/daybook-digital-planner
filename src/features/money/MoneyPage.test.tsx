import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';
import { MoneyPage } from './MoneyPage';
import { DEFAULT_CATEGORIES, useMoneyStore } from './moneyStore';

const renderAt = (url = '/money') =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <MoneyPage />
    </MemoryRouter>,
  );

describe('Money page', () => {
  beforeEach(() =>
    useMoneyStore.setState({
      transactions: [],
      categories: DEFAULT_CATEGORIES,
      budget: 0,
      subscriptions: [],
    }),
  );

  it('adds an expense and shows it in the month', async () => {
    const user = userEvent.setup();
    renderAt();

    await user.click(screen.getByRole('button', { name: 'Expense' }));
    const dialog = screen.getByRole('dialog', { name: 'Add expense' });
    await user.type(within(dialog).getByLabelText('Amount'), '1,250');
    await user.click(within(dialog).getByRole('radio', { name: 'Shopping' }));
    await user.type(within(dialog).getByLabelText('Note'), 'Shoes');
    await user.click(within(dialog).getByRole('button', { name: 'Save' }));

    expect(useMoneyStore.getState().transactions[0]).toMatchObject({
      amount: 1250,
      category: 'shopping',
      note: 'Shoes',
      type: 'exp',
    });
    expect(screen.getByText('Shoes')).toBeInTheDocument();
  });

  it('opens the expense sheet from the + menu link', () => {
    renderAt('/money?new=expense');
    expect(screen.getByRole('dialog', { name: 'Add expense' })).toBeInTheDocument();
  });

  it('hides amounts', async () => {
    const user = userEvent.setup();
    renderAt();
    await user.click(screen.getByRole('button', { name: 'Hide amounts' }));
    expect(screen.getAllByLabelText('Amount hidden').length).toBeGreaterThan(0);
  });
});
