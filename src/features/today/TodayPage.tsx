import { PageHeader } from '@/components/PageHeader';
import { Card } from '@/components/Card';
import { useAppStore } from '@/store';

function greeting(hour: number): string {
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function TodayPage() {
  const name = useAppStore((s) => s.profile.name);
  const now = new Date();
  const date = now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <>
      <PageHeader title={`${greeting(now.getHours())}${name ? `, ${name}` : ''}`} subtitle={date} />
      <Card title="Today">
        <p style={{ margin: 0, color: 'var(--muted)' }}>
          Your plan, tasks and habits for the day will show here.
        </p>
      </Card>
    </>
  );
}
