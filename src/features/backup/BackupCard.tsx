import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Download, Upload } from 'lucide-react';
import { Card } from '@/components/Card';
import { useLockStore } from '@/features/lock/lockStore';
import { useAppStore } from '@/store';
import type { AppState } from '@/store/types';
import {
  BackupError,
  decryptLegacyBackup,
  legacyToAppState,
  parseBackup,
  summarise,
} from './importBackup';
import type { EncryptedV1 } from './backupFormat';
import {
  exportFullBackup,
  parseFullBackup,
  restoreFullBackup,
  summariseFull,
  type FullBackup,
} from './fullBackup';

type Step =
  | { name: 'idle' }
  | { name: 'password'; backup: EncryptedV1 }
  | { name: 'confirm'; state: AppState; exported: number }
  | { name: 'full'; backup: FullBackup };

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

function download(filename: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const link = Object.assign(document.createElement('a'), { href: url, download: filename });
  link.click();
  URL.revokeObjectURL(url);
}

export function BackupCard() {
  const fileInput = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState<Step>({ name: 'idle' });
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setMessage('');

    try {
      const text = await file.text();
      const full = (() => {
        try {
          return parseFullBackup(JSON.parse(text));
        } catch {
          return null;
        }
      })();
      if (full) {
        setStep({ name: 'full', backup: full });
        return;
      }
      const parsed = parseBackup(text);
      if (parsed.kind === 'encrypted') setStep({ name: 'password', backup: parsed.backup });
      else if (parsed.kind === 'legacy')
        setStep({
          name: 'confirm',
          state: legacyToAppState(parsed.backup.state, parsed.backup.images),
          exported: parsed.backup.exported,
        });
      else setStep({ name: 'confirm', state: parsed.state, exported: parsed.exported });
    } catch (err) {
      setMessage(err instanceof BackupError ? err.message : 'Could not read that file.');
    }
  };

  const unlockFile = async (e: FormEvent) => {
    e.preventDefault();
    if (step.name !== 'password') return;
    setBusy(true);
    try {
      const backup = await decryptLegacyBackup(step.backup, password);
      setStep({
        name: 'confirm',
        state: legacyToAppState(backup.state, backup.images),
        exported: backup.exported,
      });
      setPassword('');
    } catch (err) {
      setMessage(err instanceof BackupError ? err.message : 'Could not open that file.');
    } finally {
      setBusy(false);
    }
  };

  const restore = () => {
    if (step.name !== 'confirm') return;
    useAppStore.getState().replaceAll(step.state);
    setStep({ name: 'idle' });
    // Ask for the backup's PIN straight away, if it had one.
    if (step.state.security.pin) useLockStore.getState().setUnlocked(false);
    else setMessage('Backup restored.');
  };

  const saveBackup = async () => {
    const date = new Date().toISOString().slice(0, 10);
    download(`daycraft-backup-${date}.json`, await exportFullBackup());
    setMessage('Backup downloaded. It has everything except photos and voice notes.');
  };

  const summary = step.name === 'confirm' ? summarise(step.state, step.exported) : null;

  return (
    <Card title="Backup">
      <p className="settings-note">
        Your data lives only on this device. Download a backup now and then, or restore one from the
        old Daybook app.
      </p>

      <div className="row">
        <button type="button" className="btn" onClick={() => void saveBackup()}>
          <Download size={18} aria-hidden />
          Download backup
        </button>
        <button type="button" className="btn ghost" onClick={() => fileInput.current?.click()}>
          <Upload size={18} aria-hidden />
          Restore a backup
        </button>
        <input
          ref={fileInput}
          type="file"
          accept=".json,application/json"
          hidden
          onChange={onFile}
          aria-label="Backup file"
        />
      </div>

      {step.name === 'password' && (
        <form className="pin-form" style={{ marginTop: 16 }} onSubmit={unlockFile}>
          <label>
            This backup is encrypted. Enter its password.
            <input
              type="password"
              autoComplete="off"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          <div className="row">
            <button type="submit" className="btn" disabled={busy || !password}>
              {busy ? 'Opening…' : 'Open backup'}
            </button>
            <button type="button" className="btn ghost" onClick={() => setStep({ name: 'idle' })}>
              Cancel
            </button>
          </div>
        </form>
      )}

      {summary && (
        <div className="restore-box" role="region" aria-label="Restore this backup">
          <p>
            <b>Restore this backup?</b> From{' '}
            {new Date(summary.exported).toLocaleString('en-IN', {
              dateStyle: 'medium',
              timeStyle: 'short',
            })}
            {summary.name && ` for ${summary.name}`}: {plural(summary.tasks, 'task')},{' '}
            {plural(summary.habits, 'habit')},{' '}
            {plural(summary.diaryEntries, 'diary entry', 'diary entries')}.
          </p>
          <p className="settings-note">
            It replaces everything on this device.
            {summary.hasPin && ' You’ll unlock with the PIN that was set when the backup was made.'}
          </p>
          <div className="row">
            <button type="button" className="btn" onClick={restore}>
              Restore
            </button>
            <button type="button" className="btn ghost" onClick={() => setStep({ name: 'idle' })}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {step.name === 'full' && (
        <div className="restore-box" role="region" aria-label="Restore this backup">
          <p>
            <b>Restore this backup?</b> From{' '}
            {new Date(step.backup.exported).toLocaleString('en-IN', {
              dateStyle: 'medium',
              timeStyle: 'short',
            })}
            : {summariseFull(step.backup)}.
          </p>
          <p className="settings-note">
            It replaces everything on this device. The app reloads afterwards.
          </p>
          <div className="row">
            <button
              type="button"
              className="btn"
              onClick={() => void restoreFullBackup(step.backup)}
            >
              Restore
            </button>
            <button type="button" className="btn ghost" onClick={() => setStep({ name: 'idle' })}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {message && (
        <p className="settings-note" role="status" style={{ marginTop: 12 }}>
          {message}
        </p>
      )}
    </Card>
  );
}
