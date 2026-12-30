import { useEffect } from 'react';
import { RouterProvider } from 'react-router';
import { router } from '@/app/router';
import { useThemeSync } from '@/lib/theme';
import { runLegacyMigrations } from '@/features/backup/migrations';
import { Welcome } from '@/features/welcome/Welcome';
import { LockScreen } from '@/features/lock/LockScreen';
import { useLockStore } from '@/features/lock/lockStore';
import { useAutoLock } from '@/features/lock/useAutoLock';
import { useAppStore, useHydrated } from '@/store';

export function App() {
  useThemeSync();
  useAutoLock();
  const hydrated = useHydrated();
  const hasPin = useAppStore((s) => s.security.pin !== null);
  const unlocked = useLockStore((s) => s.unlocked);
  const legacyData = useAppStore((s) => s.legacyData);
  const needsWelcome = useAppStore(
    (s) => !s.settings.onboarded && !s.profile.name && !s.security.pin,
  );

  // Move any data restored from the old app into the rebuilt features.
  useEffect(() => {
    if (hydrated && legacyData) runLegacyMigrations();
  }, [hydrated, legacyData]);

  // Wait for saved data so the first screen shows the right name and theme.
  if (!hydrated) return null;

  if (needsWelcome) return <Welcome />;
  if (hasPin && !unlocked) return <LockScreen />;

  return <RouterProvider router={router} />;
}
