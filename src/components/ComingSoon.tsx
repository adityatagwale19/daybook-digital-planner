import { navItem } from '@/app/navigation';
import { Card } from './Card';
import { PageHeader } from './PageHeader';

/** Placeholder for pages that are not rebuilt yet. */
export function ComingSoon({ path }: { path: string }) {
  const item = navItem(path);
  if (!item) return null;
  const Icon = item.icon;

  return (
    <>
      <PageHeader title={item.label} />
      <Card>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <Icon size={22} aria-hidden style={{ color: 'var(--acc)' }} />
          <p style={{ margin: 0, color: 'var(--muted)' }}>
            This page is being rebuilt. It arrives on day {item.day} of the roadmap.
          </p>
        </div>
      </Card>
    </>
  );
}
