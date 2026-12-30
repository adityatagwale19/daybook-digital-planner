import { useState, type FormEvent, type ReactNode } from 'react';
import { Lock } from 'lucide-react';
import { create } from 'zustand';
import { verifyPin } from '@/lib/crypto/pin';
import { useAppStore } from '@/store';

/** Which private pages are open in this session. Memory only: closing the app locks them again. */
const useOpenPages = create<{ open: string[]; unlock: (id: string) => void }>()((set) => ({
  open: [],
  unlock: (id) => set((s) => ({ open: [...s.open, id] })),
}));

/** Asks for the PIN again before showing a private page. Without a PIN set, it just shows the page. */
export function PrivateGate({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  const pin = useAppStore((s) => s.security.pin);
  const open = useOpenPages((s) => s.open.includes(id));
  const unlock = useOpenPages((s) => s.unlock);
  const [entry, setEntry] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (!pin || open) return <>{children}</>;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const ok = await verifyPin(entry, pin);
    setBusy(false);
    if (ok) unlock(id);
    else {
      setError('That PIN isn’t right.');
      setEntry('');
    }
  };

  return (
    <div className="private-gate">
      <Lock size={32} aria-hidden />
      <h1>{title} is private</h1>
      <p>Enter your PIN to open it.</p>
      <form onSubmit={submit} className="quick-add">
        <input
          type="password"
          inputMode="numeric"
          autoComplete="off"
          value={entry}
          onChange={(e) => setEntry(e.target.value.replace(/\D/g, ''))}
          maxLength={6}
          aria-label="PIN"
          autoFocus
        />
        <button type="submit" className="btn" disabled={busy || entry.length < 4}>
          Open
        </button>
      </form>
      {error && (
        <p className="today-notice" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
