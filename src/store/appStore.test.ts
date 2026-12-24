import { beforeEach, describe, expect, it } from 'vitest';
import { initialState, useAppStore } from './appStore';

describe('app store', () => {
  beforeEach(() => useAppStore.getState().reset());

  it('updates settings without touching other fields', () => {
    useAppStore.getState().updateSettings({ accent: 'teal' });
    const { settings } = useAppStore.getState();
    expect(settings.accent).toBe('teal');
    expect(settings.mode).toBe(initialState.settings.mode);
  });

  it('resets to the initial state', () => {
    useAppStore.getState().updateProfile({ name: 'Aditya' });
    useAppStore.getState().reset();
    expect(useAppStore.getState().profile.name).toBe('');
  });
});
