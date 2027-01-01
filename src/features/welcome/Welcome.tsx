import { useEffect, useState } from 'react';
import { ArrowRight, Lock } from 'lucide-react';
import { createPinHash, isValidPin } from '@/lib/crypto/pin';
import { ACCENTS, type AccentId, type ColorMode } from '@/lib/theme';
import { useLockStore } from '@/features/lock/lockStore';
import { useAppStore } from '@/store';
import { hiddenFor, ROLES } from './roles';
import { Sticker, type StickerName } from '@/components/Sticker';
import { addSampleData } from '@/features/sample/sampleData';
import './Welcome.css';

const HELLOS = ['Hello', 'नमस्कार', 'नमस्ते', 'வணக்கம்', 'নমস্কার', 'નમસ્તે', 'ನಮಸ್ಕಾರ'];
const STEPS = 5;
/** A day, from morning tea to a good night's sleep. */
const DIAL: StickerName[] = ['sun', 'briefcase', 'coin', 'dumbbell', 'notebook', 'moon'];

/** First-run flow: a short welcome, name, what fills your days, look, and an optional PIN. */
export function Welcome() {
  const { updateProfile, updateSettings, updateSecurity } = useAppStore.getState();
  const settings = useAppStore((s) => s.settings);
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [roles, setRoles] = useState<string[]>([]);
  const [pin, setPin] = useState('');
  // The demo build starts with sample data ticked, so the prototype looks lived-in.
  const [sample, setSample] = useState(import.meta.env.VITE_DEMO === '1');
  const [busy, setBusy] = useState(false);
  const [hello, setHello] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setHello((h) => (h + 1) % HELLOS.length), 1600);
    return () => clearInterval(id);
  }, []);

  const finish = async () => {
    setBusy(true);
    if (sample) addSampleData();
    updateProfile({ name: name.trim() });
    updateSettings({ hiddenPages: hiddenFor(roles), onboarded: true });
    if (isValidPin(pin)) {
      updateSecurity({ pin: await createPinHash(pin) });
      useLockStore.getState().setUnlocked(true);
    }
  };

  const next = () => setStep((s) => s + 1);

  return (
    <div className="welcome" role="dialog" aria-modal="true" aria-label="Welcome to Daycraft">
      {step > 0 && (
        <div className="welcome-dots" aria-label={`Step ${step} of ${STEPS - 1}`}>
          {Array.from({ length: STEPS - 1 }, (_, i) => (
            <span key={i} className={i < step ? 'on' : ''} />
          ))}
        </div>
      )}

      {step === 0 && (
        <div className="welcome-step splash">
          <div className="day-dial" aria-hidden>
            <svg viewBox="0 0 200 200">
              <circle cx="100" cy="100" r="88" className="dial-track" />
              <circle cx="100" cy="100" r="88" className="dial-sweep" />
            </svg>
            {DIAL.map((name, i) => {
              const a = (i / DIAL.length) * Math.PI * 2 - Math.PI / 2;
              return (
                <span
                  key={name}
                  className="dial-moment"
                  style={{
                    left: `${50 + Math.cos(a) * 40}%`,
                    top: `${50 + Math.sin(a) * 40}%`,
                    animationDelay: `${i * 0.35}s`,
                  }}
                >
                  <Sticker name={name} size={46} />
                </span>
              );
            })}
            <span key={hello} className="dial-hello">
              {HELLOS[hello]}
            </span>
          </div>
          <h1>Craft the life you envision.</h1>
          <p>Plan intentionally. Grow consistently. Live fully. One day at a time.</p>
          <button type="button" className="btn welcome-cta" onClick={next}>
            Begin my day <ArrowRight size={18} aria-hidden />
          </button>
          <small>Free · No account needed · Works offline</small>
        </div>
      )}

      {step === 1 && (
        <form
          className="welcome-step"
          onSubmit={(e) => {
            e.preventDefault();
            next();
          }}
        >
          <span className="welcome-avatar" aria-hidden>
            {name.trim()[0]?.toUpperCase() ?? '🙂'}
          </span>
          <h2>{name.trim() ? `Nice to meet you, ${name.trim()}.` : 'What should we call you?'}</h2>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your first name"
            aria-label="Your first name"
            autoFocus
            maxLength={40}
          />
          <button type="submit" className="btn welcome-cta">
            Continue <ArrowRight size={18} aria-hidden />
          </button>
        </form>
      )}

      {step === 2 && (
        <div className="welcome-step">
          <h2>What fills your days?</h2>
          <p>Pick any. Daycraft shows the pages you need. You can change this later in Settings.</p>
          <div className="role-grid">
            {ROLES.map((r) => (
              <button
                key={r.id}
                type="button"
                className="role"
                aria-pressed={roles.includes(r.id)}
                onClick={() =>
                  setRoles((cur) =>
                    cur.includes(r.id) ? cur.filter((x) => x !== r.id) : [...cur, r.id],
                  )
                }
              >
                <span aria-hidden>{r.emoji}</span>
                {r.label}
              </button>
            ))}
          </div>
          <button type="button" className="btn welcome-cta" onClick={next}>
            Continue <ArrowRight size={18} aria-hidden />
          </button>
        </div>
      )}

      {step === 3 && (
        <div className="welcome-step">
          <h2>Make it feel like yours</h2>
          <div className="segmented" role="group" aria-label="Colour mode">
            {(['light', 'dark', 'auto'] as ColorMode[]).map((m) => (
              <button
                key={m}
                type="button"
                aria-pressed={settings.mode === m}
                onClick={() => updateSettings({ mode: m })}
              >
                {m[0].toUpperCase() + m.slice(1)}
              </button>
            ))}
          </div>
          <div className="swatches welcome-swatches" role="group" aria-label="Accent colour">
            {(Object.keys(ACCENTS) as AccentId[]).map((id) => (
              <button
                key={id}
                type="button"
                className="swatch"
                style={{ '--sw': ACCENTS[id].light[0] } as React.CSSProperties}
                aria-label={ACCENTS[id].name}
                aria-pressed={settings.accent === id}
                onClick={() => updateSettings({ accent: id })}
              />
            ))}
          </div>
          <div className="welcome-preview">
            <b>{name.trim() ? `Good day, ${name.trim()}` : 'Good day'}</b>
            <div className="goal-bar">
              <span style={{ width: '62%' }} />
            </div>
            <small>3 of 5 done today</small>
          </div>
          <button type="button" className="btn welcome-cta" onClick={next}>
            Continue <ArrowRight size={18} aria-hidden />
          </button>
        </div>
      )}

      {step === 4 && (
        <form
          className="welcome-step"
          onSubmit={(e) => {
            e.preventDefault();
            void finish();
          }}
        >
          <Lock size={36} aria-hidden className="welcome-lock" />
          <h2>Yours alone</h2>
          <div className="vault">
            <div>
              <b>0</b>
              <small>accounts needed</small>
            </div>
            <div>
              <b>0</b>
              <small>ads</small>
            </div>
            <div>
              <b>0</b>
              <small>trackers</small>
            </div>
          </div>
          <p>Everything stays on this device. Add a PIN so only you can open it (optional).</p>
          <input
            type="password"
            inputMode="numeric"
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
            placeholder="4–6 digit PIN"
            aria-label="PIN"
          />
          <label className="sample-toggle">
            <input type="checkbox" checked={sample} onChange={(e) => setSample(e.target.checked)} />
            <span>
              <b>Fill with sample data</b>
              <small>See every page in action. Delete it any time.</small>
            </span>
          </label>
          <button
            type="submit"
            className="btn welcome-cta"
            disabled={busy || (pin.length > 0 && !isValidPin(pin))}
          >
            {pin ? 'Set PIN and start' : 'Start without a PIN'} <ArrowRight size={18} aria-hidden />
          </button>
        </form>
      )}
    </div>
  );
}
