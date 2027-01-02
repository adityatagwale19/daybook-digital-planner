import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from '@/App';
import { createPinHash } from '@/lib/crypto/pin';
import { useAppStore } from '@/store';
import { useLockStore } from './lockStore';

describe('lock screen', () => {
  beforeEach(async () => {
    useAppStore.getState().reset();
    useAppStore.getState().updateSecurity({ pin: await createPinHash('2580', 1_000) });
    useLockStore.getState().setUnlocked(false);
  });

  it('opens the app with the right PIN', async () => {
    const user = userEvent.setup();
    render(<App />);
    expect(await screen.findByText('Enter your PIN')).toBeInTheDocument();

    for (const d of '2580') await user.click(screen.getByRole('button', { name: d }));
    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: /^(good (morning|afternoon|evening)|still up)/i,
      }),
    ).toBeInTheDocument();
  });

  it('counts wrong tries', async () => {
    const user = userEvent.setup();
    render(<App />);
    await screen.findByText('Enter your PIN');

    for (const d of '1111') await user.click(screen.getByRole('button', { name: d }));
    expect(await screen.findByText(/4 tries left/)).toBeInTheDocument();
    expect(useAppStore.getState().security.failedTries).toBe(1);
  });
});
