import { useEffect, useState } from 'react';
import { applyTheme, DEFAULT_THEME, type ThemeSettings } from './applyTheme';

const STORAGE_KEY = 'daybook.theme';
const darkQuery = '(prefers-color-scheme: dark)';

function loadTheme(): ThemeSettings {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? { ...DEFAULT_THEME, ...JSON.parse(saved) } : DEFAULT_THEME;
  } catch {
    return DEFAULT_THEME;
  }
}

/**
 * Keeps the page theme in sync with the user's choice and the system setting.
 * Stored in localStorage for now; it moves into the settings store on Day 2.
 */
export function useTheme() {
  const [theme, setTheme] = useState<ThemeSettings>(loadTheme);

  useEffect(() => {
    const media = window.matchMedia(darkQuery);
    const update = () => applyTheme(theme, media.matches);

    update();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(theme));
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [theme]);

  const updateTheme = (change: Partial<ThemeSettings>) => setTheme((t) => ({ ...t, ...change }));

  return { theme, updateTheme };
}
