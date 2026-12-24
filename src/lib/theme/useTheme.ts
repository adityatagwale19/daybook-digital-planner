import { useEffect } from 'react';
import { useAppStore } from '@/store';
import { applyTheme } from './applyTheme';

const darkQuery = '(prefers-color-scheme: dark)';

/** Keeps the page colours in sync with the saved settings and the system setting. */
export function useThemeSync(): void {
  const mode = useAppStore((s) => s.settings.mode);
  const theme = useAppStore((s) => s.settings.theme);
  const accent = useAppStore((s) => s.settings.accent);

  useEffect(() => {
    const media = window.matchMedia(darkQuery);
    const update = () => applyTheme({ mode, theme, accent }, media.matches);

    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [mode, theme, accent]);
}
