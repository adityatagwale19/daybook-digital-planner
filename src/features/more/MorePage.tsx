import { Link } from 'react-router';
import { NAV_GROUPS, visibleItems } from '@/app/navigation';
import { useAppStore } from '@/store';
import { PageHeader } from '@/components/PageHeader';
import { Sticker } from '@/components/Sticker';
import './MorePage.css';

/** Phone-only page listing every section, grouped like the laptop sidebar. */
export function MorePage() {
  const items = visibleItems(useAppStore((s) => s.settings.hiddenPages));
  return (
    <>
      <PageHeader title="Everything" subtitle="Every part of your Daybook" sticker="confetti" />
      {NAV_GROUPS.filter((g) => items.some((i) => i.group === g.id)).map((group) => (
        <section key={group.id} className="more-group">
          <h2>{group.label}</h2>
          <div className="more-grid">
            {items
              .filter((item) => item.group === group.id)
              .map(({ path, label, sticker, color }) => (
                <Link
                  key={path}
                  to={`/${path}`}
                  className="more-tile"
                  style={{ '--item': color } as React.CSSProperties}
                >
                  <Sticker name={sticker} size={40} />
                  <span>{label}</span>
                </Link>
              ))}
          </div>
        </section>
      ))}
    </>
  );
}
