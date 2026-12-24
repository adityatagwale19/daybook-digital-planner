import { RouterProvider } from 'react-router';
import { router } from '@/app/router';
import { useThemeSync } from '@/lib/theme';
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

  // Wait for saved data so the first screen shows the right name and theme.
  if (!hydrated) return null;

  if (hasPin && !unlocked) return <LockScreen />;

  return <RouterProvider router={router} />;
}
