import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { DEFAULT_THEME } from '@/lib/theme';
import { idbStorage } from '@/lib/storage/idbStorage';
import type { AppState, Profile, Security, Settings } from './types';

export const initialState: AppState = {
  profile: { name: '' },
  settings: { ...DEFAULT_THEME, autoLockMinutes: 5, onboarded: false, hiddenPages: [] },
  security: { pin: null, failedTries: 0, strikes: 0, lockedUntil: 0 },
  legacyData: null,
};

interface Actions {
  updateProfile: (change: Partial<Profile>) => void;
  updateSettings: (change: Partial<Settings>) => void;
  updateSecurity: (change: Partial<Security>) => void;
  replaceAll: (state: AppState) => void;
  reset: () => void;
}

export const useAppStore = create<AppState & Actions>()(
  persist(
    (set) => ({
      ...initialState,
      updateProfile: (change) => set((s) => ({ profile: { ...s.profile, ...change } })),
      updateSettings: (change) => set((s) => ({ settings: { ...s.settings, ...change } })),
      updateSecurity: (change) => set((s) => ({ security: { ...s.security, ...change } })),
      replaceAll: (state) => set(state),
      reset: () => set(initialState),
    }),
    {
      name: 'daybook.state',
      version: 1,
      storage: createJSONStorage(() => idbStorage),
      // Only data is saved, never the action functions.
      // New settings added in later versions get their defaults instead of undefined.
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<AppState>;
        return {
          ...current,
          ...p,
          profile: { ...current.profile, ...p.profile },
          settings: { ...current.settings, ...p.settings },
          security: { ...current.security, ...p.security },
        };
      },
      partialize: ({ profile, settings, security, legacyData }) => ({
        profile,
        settings,
        security,
        legacyData,
      }),
    },
  ),
);
