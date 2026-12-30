import { Link } from 'react-router';
import { Card } from '@/components/Card';
import { dayOfWeek } from '@/lib/date';
import { useStoreReady } from '@/lib/storage/createCollection';
import { useReviews } from './reviewStore';
import { reviewWeek } from './weekStats';

/** On Friday to Monday, a nudge to close the week if it isn't reviewed yet. */
export function ReviewToday({ day }: { day: string }) {
  const ready = useStoreReady(useReviews);
  const done = useReviews((s) => s.weeks[reviewWeek(day)]?.done);
  const dow = dayOfWeek(day);
  if (!ready || done || !(dow === 0 || dow === 1 || dow >= 5)) return null;
  return (
    <Card title="Weekly review">
      <p className="today-empty">
        Five minutes to look back at your week and pick three priorities for the next one.
      </p>
      <Link to="/review" className="btn ghost">
        Start the review
      </Link>
    </Card>
  );
}
