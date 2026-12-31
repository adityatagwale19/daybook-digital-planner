import { describe, expect, it } from 'vitest';
import { isDark, themeVariables } from './applyTheme';

describe('isDark', () => {
  it('follows the system in auto mode', () => {
    expect(isDark('auto', true)).toBe(true);
    expect(isDark('auto', false)).toBe(false);
  });

  it('ignores the system when the user picks a mode', () => {
    expect(isDark('light', true)).toBe(false);
    expect(isDark('dark', false)).toBe(true);
  });
});

describe('themeVariables', () => {
  it('uses the light theme surface and accent', () => {
    const vars = themeVariables({ mode: 'light', theme: 'paper', accent: 'teal' }, false);
    expect(vars['--bg']).toBe('#EFE8DA');
    expect(vars['--acc']).toBe('#14808A');
  });

  it('always uses the Night surface in dark mode', () => {
    const vars = themeVariables({ mode: 'dark', theme: 'paper', accent: 'teal' }, true);
    expect(vars['--bg']).toBe('#15130F');
    expect(vars['--acc']).toBe('#4CC1CB');
  });
});
