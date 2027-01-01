import { useEffect, useState } from 'react';
import { Bell, X } from 'lucide-react';
import { useStoreReady } from '@/lib/storage/createCollection';
import { dueNow, hmOf, useReminders, ymdOf, type Reminder } from './reminders';
import './Reminders.css';

/** Shows a system notification if allowed, through the service worker when there is one. */
async function notify(text: string) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  const options = { body: text, icon: './icon-192.png', tag: `daybook-${text}` };
  try {
    const reg = await navigator.serviceWorker?.getRegistration();
    if (reg) return void (await reg.showNotification('Daycraft', options));
  } catch {
    // fall through to a plain notification
  }
  new Notification('Daycraft', options);
}

/** Adds a one-off copy of a reminder ten minutes from now. */
function snoozeReminder(r: Reminder) {
  const at = new Date(Date.now() + 10 * 60_000);
  useReminders.getState().save({
    text: r.text,
    kind: 'once',
    time: hmOf(at),
    date: ymdOf(at),
    days: [],
    everyHours: 0,
    until: '',
    on: true,
    lastFired: '',
    created: Date.now(),
  });
}

/** Checks reminders every 20 seconds while the app is open and shows the ones that are due. */
export function ReminderWatcher() {
  const ready = useStoreReady(useReminders);
  const [shown, setShown] = useState<Reminder[]>([]);

  useEffect(() => {
    if (!ready) return;
    const check = () => {
      const { items, save } = useReminders.getState();
      for (const { r, slot } of dueNow(items, new Date())) {
        // A one-off turns itself off once it has fired
        save({ ...r, lastFired: slot, on: r.kind === 'once' ? false : r.on });
        void notify(r.text);
        setShown((s) => [...s.filter((x) => x.id !== r.id), r]);
      }
    };
    check();
    const id = setInterval(check, 20_000);
    return () => clearInterval(id);
  }, [ready]);

  if (!shown.length) return null;
  const dismiss = (id: string) => setShown((s) => s.filter((x) => x.id !== id));
  const snooze = (r: Reminder) => {
    snoozeReminder(r);
    dismiss(r.id);
  };

  return (
    <div className="reminder-toasts" role="status" aria-live="assertive">
      {shown.map((r) => (
        <div key={r.id} className="reminder-toast">
          <Bell size={18} aria-hidden />
          <p>{r.text}</p>
          <button type="button" className="btn ghost" onClick={() => snooze(r)}>
            Snooze 10 min
          </button>
          <button
            type="button"
            className="icon-btn"
            aria-label="Dismiss"
            onClick={() => dismiss(r.id)}
          >
            <X size={16} />
          </button>
        </div>
      ))}
    </div>
  );
}
