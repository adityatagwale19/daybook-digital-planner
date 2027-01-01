import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { MemoryRouter } from 'react-router';
import { createPinHash } from '@/lib/crypto/pin';
import { useAppStore } from '@/store';
import { useLockStore } from './lockStore';
import { PageGate } from './PageGate';

describe('locked pages', () => {
  beforeEach(async () => {
    useAppStore.getState().reset();
    useAppStore.getState().updateSecurity({ pin: await createPinHash('2580', 1_000) });
    useAppStore.getState().updateSettings({ lockedPages: ['diary'] });
    useLockStore.getState().setUnlocked(true);
  });

  it('asks for the PIN before showing a locked page, once per session', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/diary']}>
        <PageGate>
          <h1>Secret diary</h1>
        </PageGate>
      </MemoryRouter>,
    );
    expect(await screen.findByRole('heading', { name: 'Diary is locked' })).toBeInTheDocument();
    for (const d of '2580') await user.click(screen.getByRole('button', { name: d }));
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Secret diary' }),
    ).toBeInTheDocument();
    expect(useLockStore.getState().openPages).toContain('diary');

    // Locking the app closes the page again
    useLockStore.getState().setUnlocked(false);
    expect(useLockStore.getState().openPages).toEqual([]);
  });
});
