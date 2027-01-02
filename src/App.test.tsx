import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { useAppStore } from '@/store';
import { App } from './App';

describe('App', () => {
  beforeEach(() => useAppStore.getState().updateSettings({ onboarded: true }));

  it('opens on the Today page', async () => {
    render(<App />);
    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: /^(good (morning|afternoon|evening)|still up)/i,
      }),
    ).toBeInTheDocument();
  });

  it('shows the main navigation', async () => {
    render(<App />);
    const navs = await screen.findAllByRole('navigation', { name: 'Main' });
    expect(navs.length).toBeGreaterThan(0);
  });
});
