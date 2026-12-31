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
      version: 4,
      storage: createJSONStorage(() => idbStorage),
      // v2–v4 changed the default look (Studio + orange, Mela + rani, Glass + indigo, now Paper + olive).
      // People still on an old default move to the new one; anyone who picked a look keeps it.
      migrate: (persisted, version) => {
        const p = (persisted ?? {}) as Partial<AppState>;
        const t = p.settings?.theme;
        const a = p.settings?.accent;
        const oldDefault =
          (version < 2 && t === 'studio' && a === 'orange') ||
          (version < 3 && t === 'mela' && a === 'rani') ||
          (version < 4 && t === 'glass' && a === 'indigo');
        if (oldDefault) {
          return { ...p, settings: { ...p.settings!, theme: 'paper', accent: 'olive' } };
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
