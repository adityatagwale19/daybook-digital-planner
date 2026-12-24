import { ACCENTS, DARK_THEME, LIGHT_THEMES, type AccentId, type LightThemeId } from './palettes';

export type ColorMode = 'light' | 'dark' | 'auto';

export interface ThemeSettings {
  mode: ColorMode;
  theme: LightThemeId;
  accent: AccentId;
}

export const DEFAULT_THEME: ThemeSettings = { mode: 'auto', theme: 'studio', accent: 'orange' };

/** Works out whether dark colours should be used right now. */
export function isDark(mode: ColorMode, systemPrefersDark: boolean): boolean {
  return mode === 'dark' || (mode === 'auto' && systemPrefersDark);
}

/** Returns the CSS variables for a theme, so they can be tested without a browser. */
export function themeVariables(settings: ThemeSettings, dark: boolean): Record<string, string> {
  const surface = dark ? DARK_THEME : LIGHT_THEMES[settings.theme];
  const [acc, accInk, accSoft] = ACCENTS[settings.accent][dark ? 'dark' : 'light'];

  return {
    '--bg': surface.bg,
    '--card': surface.card,
    '--sunk': surface.sunk,
    '--line': surface.line,
    '--ink': surface.ink,
    '--muted': surface.muted,
    '--acc': acc,
    '--acc-ink': accInk,
    '--acc-soft': accSoft,
  };
}

/** Writes the theme to the page: CSS variables, a `dark` class and the browser bar colour. */
export function applyTheme(settings: ThemeSettings, systemPrefersDark: boolean): void {
  const dark = isDark(settings.mode, systemPrefersDark);
  const root = document.documentElement;

  for (const [name, value] of Object.entries(themeVariables(settings, dark))) {
    root.style.setProperty(name, value);
  }
  root.classList.toggle('dark', dark);
  root.style.colorScheme = dark ? 'dark' : 'light';

  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (meta) meta.content = dark ? DARK_THEME.bg : LIGHT_THEMES[settings.theme].bg;
}
