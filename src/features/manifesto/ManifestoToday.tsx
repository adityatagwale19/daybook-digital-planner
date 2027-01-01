import { Link } from 'react-router';
import { Check, ChevronRight } from 'lucide-react';
import { burstFrom } from '@/features/celebrate/confetti';
import { today } from '@/lib/date';
import { useStoreReady } from '@/lib/storage/createCollection';
import { readStreak, useManifesto } from './manifestoStore';
import './Manifesto.css';

/** Today's card: the manifesto title, one line to carry through the day, and a tick once read. */
export function ManifestoToday() {
  const ready = useStoreReady(useManifesto);
  const { title, lines, reads, markRead } = useManifesto();
  if (!ready || !lines.length) return null;
  const day = today();
  const read = reads.includes(day);
  const streak = readStreak(reads, day);
  // A different line each day, so every promise gets its turn
  const dayNumber = Math.floor(new Date(`${day}T00:00`).getTime() / 86_400_000);
  const line = lines[dayNumber % lines.length];

  return (
    <section className="mf-today cinema" aria-label="My manifesto">
      <div className="mf-today-top">
        <small>My manifesto{streak ? ` · ${streak}-day streak` : ''}</small>
        {read && (
          <span className="mf-today-read">
            <Check size={14} /> Read today
          </span>
        )}
      </div>
      <h2>{title}</h2>
      <p className="mf-today-line">
        <span>Today’s line</span>
        {line}
      </p>
      <div className="mf-today-actions">
        <Link to="/manifesto" className="btn">
          {read ? 'Read again' : `Read all ${lines.length}`} <ChevronRight size={16} />
        </Link>
        {!read && (
          <button
            type="button"
            className="btn ghost"
            onClick={(e) => {
              markRead(day);
              burstFrom(e.currentTarget, { count: 40 });
            }}
          >
            <Check size={16} /> I read it
          </button>
        )}
        <Link to="/manifesto" state={{ tab: 'memorise' }} className="link-btn">
          Practise
        </Link>
      </div>
    </section>
  );
}
