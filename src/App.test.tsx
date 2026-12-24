import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from './App';

describe('App', () => {
  it('opens on the Today page', async () => {
    render(<App />);
    expect(await screen.findByRole('heading', { level: 1, name: /good/i })).toBeInTheDocument();
  });

  it('shows the main navigation', async () => {
    render(<App />);
    const navs = await screen.findAllByRole('navigation', { name: 'Main' });
    expect(navs.length).toBeGreaterThan(0);
  });
});
