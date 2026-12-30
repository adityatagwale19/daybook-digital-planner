import { today } from '@/lib/date';
import { useStoreReady } from '@/lib/storage/createCollection';
import { daysUntil, upcoming, useCountdowns } from './momentsStore';

/** The next thing you're counting down to, as one line for Today. */
export function NextCountdown() {
  const ready = useStoreReady(useCountdowns);
  const items = useCountdowns((s) => s.items);
  const day = today();
  const next = ready ? upcoming(items, day)[0] : undefined;
  if (!next) return null;
  const n = daysUntil(next, day);
  return (
    <p className="hero-small">
      <span aria-hidden>{next.emoji}</span> {next.title}{' '}
      {n === 0 ? 'is today!' : `in ${n} day${n === 1 ? '' : 's'}`}
    </p>
  );
}
