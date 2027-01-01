import { useEffect, useState, type FormEvent } from 'react';
import { Cloud, CloudDownload, CloudUpload, LogOut } from 'lucide-react';
import { Card } from '@/components/Card';
import { accountsEnabled, supabase } from '@/lib/supabase/client';
import { downloadVault, uploadVault, vaultInfo } from './sync';
import { useSession } from './useSession';

type Mode = 'in' | 'up' | 'reset';

const redirectTo = () => `${location.origin}${location.pathname}`;
const when = (ms: number) =>
  new Date(ms).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

/** Optional account: sign in to keep an end-to-end encrypted copy in the cloud and move between devices. */
export function AccountCard() {
  const { session, recovering, doneRecovering } = useSession();

  if (!accountsEnabled)
    return (
      <Card title="Account and sync">
        <p className="settings-note">
          Daycraft works fully without an account. Sign-in and cloud sync turn on when this copy of
          the app is connected to a sync server.
        </p>
      </Card>
    );

  return (
    <Card title="Account and sync">
      {recovering ? (
        <NewPassword onDone={doneRecovering} />
      ) : session ? (
        <Signed userId={session.user.id} email={session.user.email ?? ''} />
      ) : (
        <SignIn />
      )}
    </Card>
  );
}

function SignIn() {
  const [mode, setMode] = useState<Mode>('in');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setBusy(true);
    setErr('');
    setMsg('');
    const res =
      mode === 'in'
        ? await supabase.auth.signInWithPassword({ email, password })
        : mode === 'up'
          ? await supabase.auth.signUp({
              email,
              password,
              options: { emailRedirectTo: redirectTo() },
            })
          : await supabase.auth.resetPasswordForEmail(email, { redirectTo: redirectTo() });
    setBusy(false);
    if (res.error) setErr(res.error.message);
    else if (mode === 'up') setMsg('Check your email to confirm your account.');
    else if (mode === 'reset') setMsg('If that email has an account, a reset link is on its way.');
  };

  const google = async () => {
    const res = await supabase?.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: redirectTo() },
    });
    if (res?.error) setErr(res.error.message);
  };

  return (
    <form onSubmit={(e) => void submit(e)}>
      <p className="settings-note">
        Sign in to back up to the cloud and use Daycraft on more than one device. Optional.
      </p>
      <div className="segmented" role="group" aria-label="Account">
        {(
          [
            ['in', 'Sign in'],
            ['up', 'Create account'],
            ['reset', 'Forgot password'],
          ] as const
        ).map(([m, label]) => (
          <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)}>
            {label}
          </button>
        ))}
      </div>
      <label className="field">
        <span>Email</span>
        <input
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </label>
      {mode !== 'reset' && (
        <label className="field">
          <span>Password {mode === 'up' && '(at least 8 characters)'}</span>
          <input
            type="password"
            required
            minLength={8}
            autoComplete={mode === 'up' ? 'new-password' : 'current-password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
      )}
      {err && (
        <p role="alert" className="form-error">
          {err}
        </p>
      )}
      {msg && <p role="status">{msg}</p>}
      <div className="row">
        <button type="submit" className="btn" disabled={busy}>
          {mode === 'in' ? 'Sign in' : mode === 'up' ? 'Create account' : 'Send reset link'}
        </button>
        {mode !== 'reset' && (
          <button type="button" className="btn ghost" onClick={() => void google()}>
            Continue with Google
          </button>
        )}
      </div>
    </form>
  );
}

function NewPassword({ onDone }: { onDone: () => void }) {
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const save = async (e: FormEvent) => {
    e.preventDefault();
    const res = await supabase?.auth.updateUser({ password });
    if (res?.error) setErr(res.error.message);
    else onDone();
  };
  return (
    <form onSubmit={(e) => void save(e)}>
      <label className="field">
        <span>Choose a new password</span>
        <input
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </label>
      {err && (
        <p role="alert" className="form-error">
          {err}
        </p>
      )}
      <button type="submit" className="btn">
        Save new password
      </button>
    </form>
  );
}

function Signed({ userId, email }: { userId: string; email: string }) {
  const [passphrase, setPassphrase] = useState('');
  const [cloud, setCloud] = useState<number | null>(null);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    vaultInfo(userId)
      .then((info) => alive && setCloud(info?.updated ?? null))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [userId]);

  const run = async (job: () => Promise<void>) => {
    setBusy(true);
    setErr('');
    setMsg('');
    try {
      await job();
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const ok = passphrase.length >= 8;

  return (
    <>
      <p>
        <Cloud size={16} aria-hidden /> Signed in as <b>{email}</b>
      </p>
      <p className="settings-note">
        {cloud ? `Cloud copy saved ${when(cloud)}.` : 'Nothing in the cloud yet.'} Everything is
        encrypted on this device with your sync passphrase before it’s uploaded. Without the
        passphrase nobody, not even us, can read it. If you forget it, the cloud copy can’t be
        recovered.
      </p>
      <label className="field">
        <span>Sync passphrase (at least 8 characters, not your login password)</span>
        <input
          type="password"
          autoComplete="off"
          value={passphrase}
          onChange={(e) => setPassphrase(e.target.value)}
        />
      </label>
      {err && (
        <p role="alert" className="form-error">
          {err}
        </p>
      )}
      {msg && <p role="status">{msg}</p>}
      <div className="row">
        <button
          type="button"
          className="btn"
          disabled={!ok || busy}
          onClick={() =>
            void run(async () => {
              setCloud(await uploadVault(userId, passphrase));
              setMsg('Saved to the cloud.');
            })
          }
        >
          <CloudUpload size={18} aria-hidden /> Save to cloud
        </button>
        <button
          type="button"
          className="btn ghost"
          disabled={!ok || busy || !cloud}
          onClick={() => {
            if (confirm('Replace everything on this device with the cloud copy?'))
              void run(() => downloadVault(userId, passphrase));
          }}
        >
          <CloudDownload size={18} aria-hidden /> Restore from cloud
        </button>
        <button type="button" className="btn ghost" onClick={() => void supabase?.auth.signOut()}>
          <LogOut size={18} aria-hidden /> Sign out
        </button>
      </div>
    </>
  );
}
