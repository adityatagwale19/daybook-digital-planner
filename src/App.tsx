import './App.css';
import { ACCENTS, useThemeSync, type AccentId, type ColorMode } from '@/lib/theme';
import { useAppStore } from '@/store';

const MODES: { id: ColorMode; label: string }[] = [
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
  { id: 'auto', label: 'Auto' },
];

export function App() {
  useThemeSync();
  const theme = useAppStore((s) => s.settings);
  const updateTheme = useAppStore((s) => s.updateSettings);

  return (
    <main className="welcome">
      <h1>Daybook</h1>
      <p>Plan the day. Live it. Remember it.</p>

      <section className="card" aria-labelledby="look-title">
        <h2 id="look-title">Make it yours</h2>

        <div className="segmented" role="group" aria-label="Colour mode">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              aria-pressed={theme.mode === m.id}
              onClick={() => updateTheme({ mode: m.id })}
            >
              {m.label}
            </button>
          ))}
        </div>

        <div className="swatches" role="group" aria-label="Accent colour">
          {(Object.keys(ACCENTS) as AccentId[]).map((id) => (
            <button
              key={id}
              type="button"
              className="swatch"
              style={{ '--sw': ACCENTS[id].light[0] } as React.CSSProperties}
              aria-label={ACCENTS[id].name}
              aria-pressed={theme.accent === id}
              onClick={() => updateTheme({ accent: id })}
            />
          ))}
        </div>
      </section>
    </main>
  );
}
