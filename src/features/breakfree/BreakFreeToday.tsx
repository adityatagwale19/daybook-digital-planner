import { useState } from 'react';
import { Link } from 'react-router';
import { Card } from '@/components/Card';
import { useStoreReady } from '@/lib/storage/createCollection';
import { formatDuration, labelOf, streakMs, useBreakFree } from './breakFreeStore';

/** A small "days free" card on Today. Only shown if the user turned it on in Break free. */
export function BreakFreeToday() {
  const ready = useStoreReady(useBreakFree);
  const { quits, showOnToday, plainLabels } = useBreakFree();
  const [now] = useState(() => Date.now());
  if (!ready || !showOnToday || quits.length === 0) return null;

  return (
    <Card title="Break free">
      {quits.map((q, i) => (
        <p key={q.id} className="today-empty">
          <b>{labelOf(q, i, plainLabels)}</b>: {formatDuration(streakMs(q, now))} free
        </p>
      ))}
      <Link to="/break-free" className="link-btn">
        Open Break free
      </Link>
    </Card>
  );
}
