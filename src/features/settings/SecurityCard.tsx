import { useState, type FormEvent } from 'react';
import { Card } from '@/components/Card';
import { createPinHash, isValidPin } from '@/lib/crypto/pin';
import { useAppStore } from '@/store';
import { useLockStore } from '@/features/lock/lockStore';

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
    setMessage('PIN removed. Daybook opens without a PIN now.');
  };

  return (
    <Card title="Security">
      <p className="settings-note">
        Your PIN is never saved. Daybook keeps only a salted PBKDF2 hash of it.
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
