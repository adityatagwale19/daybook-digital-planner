import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from '@/App';
import { visibleItems } from '@/app/navigation';
import { useAppStore } from '@/store';
import { hiddenFor } from './roles';

describe('welcome', () => {
  beforeEach(() => useAppStore.getState().reset());

  it('walks a new person through to Today', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(await screen.findByRole('button', { name: /begin my day/i }));
    await user.type(screen.getByLabelText('Your first name'), 'Aditya');
    await user.click(screen.getByRole('button', { name: /continue/i }));
    await user.click(screen.getByRole('button', { name: /i work a job/i }));
    await user.click(screen.getByRole('button', { name: /continue/i }));
    await user.click(screen.getByRole('button', { name: /continue/i }));
    await user.click(screen.getByRole('button', { name: /start without a pin/i }));
    expect(await screen.findByRole('heading', { level: 1, name: /aditya/i })).toBeInTheDocument();
    const { settings, profile } = useAppStore.getState();
    expect(profile.name).toBe('Aditya');
    expect(settings.onboarded).toBe(true);
    expect(settings.hiddenPages).toContain('study');
    expect(settings.hiddenPages).not.toContain('work');
  });

  it('shows everything when no role is picked, and never hides Today', () => {
    expect(hiddenFor([])).toEqual([]);
    const items = visibleItems(['today', 'work']).map((i) => i.path);
    expect(items).toContain('today');
    expect(items).not.toContain('work');
  });
});
