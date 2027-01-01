import { useState, type FormEvent } from 'react';
import { Card } from '@/components/Card';
import { createPinHash, isValidPin } from '@/lib/crypto/pin';
import { useAppStore } from '@/store';
import { useLockStore } from '@/features/lock/lockStore';
import { NAV_ITEMS } from '@/app/navigation';

const NONE: string[] = [];

/** Pages that can't be locked: you need them to get around or to unlock. */
const NOT_LOCKABLE = new Set(['', 'today', 'settings', 'more']);

/** Pick pages that ask for the PIN every time, like the diary or the vision board. */
function LockPages() {
  const locked = useAppStore((s) => s.settings.lockedPages ?? NONE);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const lockPages = useLockStore((s) => s.lockPages);
  const toggle = (path: string) =>
    updateSettings({
      lockedPages: locked.includes(path) ? locked.filter((p) => p !== path) : [...locked, path],
    });
  return (
    <div className="field">
      Ask for the PIN on these pages
      <p className="settings-note">
        Even when the app is open, these pages stay locked until you enter your PIN.
      </p>
      <div className="tag-filter lock-pages">
        {NAV_ITEMS.filter((n) => !NOT_LOCKABLE.has(n.path)).map((n) => (
          <button
            key={n.path}
            type="button"
            className="chip"
            aria-pressed={locked.includes(n.path)}
            onClick={() => toggle(n.path)}
          >
            {n.label}
          </button>
        ))}
      </div>
      {locked.length > 0 && (
        <button type="button" className="btn ghost" onClick={lockPages}>
          Lock them again now
        </button>
      )}
    </div>
  );
}

const AUTO_LOCK_OPTIONS = [
  { minutes: 0, label: 'Right away' },
  { minutes: 1, label: 'After 1 minute' },
  { minutes: 5, label: 'After 5 minutes' },
  { minutes: 15, label: 'After 15 minutes' },
];

export function SecurityCard() {
  const hasPin = useAppStore((s) => s.security.pin !== null);
  const autoLock = useAppStore((s) => s.settings.autoLockMinutes);
  const updateSecurity = useAppStore((s) => s.updateSecurity);
  const updateSettings = useAppStore((s) => s.updateSettings);

  const [editing, setEditing] = useState(false);
  const [first, setFirst] = useState('');
  const [second, setSecond] = useState('');
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  const savePin = async (e: FormEvent) => {
    e.preventDefault();
    if (!isValidPin(first)) return setMessage('Use 4 to 6 digits.');
    if (first !== second) return setMessage('The two PINs don’t match.');

    setSaving(true);
    updateSecurity({ pin: await createPinHash(first), failedTries: 0, strikes: 0, lockedUntil: 0 });
    useLockStore.getState().setUnlocked(true);
    setSaving(false);
    setEditing(false);
    setFirst('');
    setSecond('');
    setMessage('PIN saved.');
  };

  const removePin = () => {
    updateSecurity({ pin: null });
    setMessage('PIN removed. Daycraft opens without a PIN now.');
  };

  return (
    <Card title="Security">
      <p className="settings-note">
        Your PIN is never saved. Daycraft keeps only a salted PBKDF2 hash of it.
      </p>

      {editing ? (
        <form className="pin-form" onSubmit={savePin}>
          <label>
            New PIN
            <input
              type="password"
              inputMode="numeric"
              autoComplete="new-password"
              maxLength={6}
              value={first}
              onChange={(e) => setFirst(e.target.value.replace(/\D/g, ''))}
            />
          </label>
          <label>
            Type it again
            <input
              type="password"
              inputMode="numeric"
              autoComplete="new-password"
              maxLength={6}
              value={second}
              onChange={(e) => setSecond(e.target.value.replace(/\D/g, ''))}
            />
          </label>
          <div className="row">
            <button type="submit" className="btn" disabled={saving}>
              {saving ? 'Saving…' : 'Save PIN'}
            </button>
            <button type="button" className="btn ghost" onClick={() => setEditing(false)}>
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <div className="row">
          <button type="button" className="btn" onClick={() => setEditing(true)}>
            {hasPin ? 'Change PIN' : 'Set a PIN'}
          </button>
          {hasPin && (
            <button type="button" className="btn ghost" onClick={removePin}>
              Remove PIN
            </button>
          )}
        </div>
      )}

      {message && (
        <p className="settings-note" role="status">
          {message}
        </p>
      )}

      {hasPin && <LockPages />}

      {hasPin && (
        <label className="settings-row">
          Lock again
          <select
            value={autoLock}
            onChange={(e) => updateSettings({ autoLockMinutes: Number(e.target.value) })}
          >
            {AUTO_LOCK_OPTIONS.map((o) => (
              <option key={o.minutes} value={o.minutes}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
      )}
    </Card>
  );
}
