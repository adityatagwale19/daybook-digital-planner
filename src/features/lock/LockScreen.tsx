import { useCallback, useEffect, useState } from 'react';
import { Delete, LockKeyhole } from 'lucide-react';
import { Logo } from '@/components/Logo';
import { lockoutSeconds, verifyPin } from '@/lib/crypto/pin';
import { useAppStore } from '@/store';
import { useLockStore } from './lockStore';
import './LockScreen.css';

const TRIES_PER_ROUND = 5;
const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'];

interface Props {
  /** Set when asking for the PIN to open one locked page instead of the whole app. */
  page?: string;
  onUnlock?: () => void;
}

export function LockScreen({ page, onUnlock }: Props = {}) {
  const pin = useAppStore((s) => s.security.pin);
  const security = useAppStore((s) => s.security);
  const updateSecurity = useAppStore((s) => s.updateSecurity);
  const name = useAppStore((s) => s.profile.name);
  const setUnlocked = useLockStore((s) => s.setUnlocked);

  const [entry, setEntry] = useState('');
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState('');
  const [now, setNow] = useState(() => Date.now());

  const waitSeconds = Math.max(0, Math.ceil((security.lockedUntil - now) / 1000));
  const paused = waitSeconds > 0;

  // Tick once a second while the keypad is paused.
  useEffect(() => {
    if (!paused) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [paused]);

  const check = useCallback(
    async (value: string) => {
      if (!pin) return;
      setChecking(true);
      const ok = await verifyPin(value, pin);
      setChecking(false);

      if (ok) {
        updateSecurity({ failedTries: 0, strikes: 0, lockedUntil: 0 });
        if (onUnlock) onUnlock();
        else setUnlocked(true);
        return;
      }

      setEntry('');
      const failedTries = security.failedTries + 1;
      if (failedTries >= TRIES_PER_ROUND) {
        const strikes = security.strikes + 1;
        updateSecurity({
          failedTries: 0,
          strikes,
          lockedUntil: Date.now() + lockoutSeconds(strikes) * 1000,
        });
        setNow(Date.now());
        setError('Too many wrong tries.');
      } else {
        updateSecurity({ failedTries });
        setError(`Wrong PIN. ${TRIES_PER_ROUND - failedTries} tries left.`);
      }
    },
    [pin, security.failedTries, security.strikes, updateSecurity, setUnlocked, onUnlock],
  );

  const press = useCallback(
    (key: string) => {
      if (paused || checking || !pin) return;
      if (key === 'del') {
        setEntry((e) => e.slice(0, -1));
        return;
      }
      setError('');
      const next = (entry + key).slice(0, pin.length);
      setEntry(next);
      if (next.length === pin.length) void check(next);
    },
    [paused, checking, pin, entry, check],
  );

  // Typing on a keyboard works too.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key)) press(e.key);
      if (e.key === 'Backspace') press('del');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [press]);

  if (!pin) return null;

  return (
    <div
      className={page ? 'lock lock-page' : 'lock'}
      role={page ? 'region' : 'dialog'}
      aria-modal={page ? undefined : true}
      aria-labelledby="lock-title"
    >
      {page ? <LockKeyhole size={40} aria-hidden /> : <Logo size={48} />}
      <h1 id="lock-title">
        {page ? `${page} is locked` : name ? `Welcome back, ${name}` : 'Welcome back'}
      </h1>
      <p className="lock-hint">{checking ? 'Checking…' : 'Enter your PIN'}</p>

      <div className="lock-dots" aria-label={`${entry.length} of ${pin.length} digits entered`}>
        {Array.from({ length: pin.length }, (_, i) => (
          <span key={i} className={i < entry.length ? 'on' : ''} />
        ))}
      </div>

      <p className="lock-error" role="alert">
        {paused ? `Too many wrong tries. Try again in ${waitSeconds}s.` : error}
      </p>

      <div className="lock-keys">
        {KEYS.map((key, i) =>
          key === '' ? (
            <span key={i} />
          ) : (
            <button
              key={i}
              type="button"
              className="lock-key"
              disabled={paused || checking}
              aria-label={key === 'del' ? 'Delete' : key}
              onClick={() => press(key)}
            >
              {key === 'del' ? <Delete size={22} aria-hidden /> : key}
            </button>
          ),
        )}
      </div>
    </div>
  );
}
