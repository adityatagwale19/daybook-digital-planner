import { RouterProvider } from 'react-router';
import { router } from '@/app/router';
import { useThemeSync } from '@/lib/theme';
import { useHydrated } from '@/store';

export function App() {
  useThemeSync();
  const hydrated = useHydrated();

  // Wait for saved data so the first screen shows the right name and theme.
  if (!hydrated) return null;

  return <RouterProvider router={router} />;
}
