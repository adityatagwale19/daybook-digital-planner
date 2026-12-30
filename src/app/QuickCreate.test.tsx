import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { useAppStore } from '@/store';
import { App } from '@/App';

describe('quick create menu', () => {
  beforeEach(() => useAppStore.getState().updateSettings({ onboarded: true }));

  it('opens from the + button and closes with Escape', async () => {
    const user = userEvent.setup();
    render(<App />);

    // jsdom is laptop-sized, so the sidebar's New button is the visible one.
    await user.click(await screen.findByRole('button', { name: /^(create|new)$/i }));
    expect(screen.getByRole('menu', { name: 'Create' })).toBeInTheDocument();
    expect(screen.getAllByRole('menuitem')).toHaveLength(7);

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });
});
