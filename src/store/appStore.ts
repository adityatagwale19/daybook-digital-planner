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
      version: 2,
      storage: createJSONStorage(() => idbStorage),
      // v2: the joyful Mela look replaced the old default (Studio with orange).
      // People still on that old default move to the new one; anyone who picked a look keeps it.
      migrate: (persisted, version) => {
        const p = (persisted ?? {}) as Partial<AppState>;
        if (version < 2 && p.settings?.theme === 'studio' && p.settings?.accent === 'orange') {
          return { ...p, settings: { ...p.settings, theme: 'mela', accent: 'rani' } };
        }
        return p;
      },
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
