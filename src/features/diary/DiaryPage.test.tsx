import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';
import { today } from '@/lib/date';
import { DiaryPage } from './DiaryPage';
import { useDiaryStore } from './diaryStore';

describe('Diary page', () => {
  beforeEach(() => useDiaryStore.setState({ entries: {} }));

  it('saves writing and mood as you go', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <DiaryPage />
      </MemoryRouter>,
    );

    await user.click(screen.getByRole('radio', { name: /good/i }));
    await user.type(screen.getByLabelText('Diary entry'), 'Shipped day five');
    await user.type(screen.getByLabelText('Good thing 1'), 'Chai with Dad');

    const entry = useDiaryStore.getState().entries[today()];
    expect(entry).toMatchObject({ mood: 3, text: 'Shipped day five' });
    expect(entry.gratitude[0]).toBe('Chai with Dad');
    expect(screen.getByText('3 words')).toBeInTheDocument();
    expect(screen.getByText(/1 day writing streak/)).toBeInTheDocument();
  });
});
