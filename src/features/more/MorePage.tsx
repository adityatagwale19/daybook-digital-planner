import { Link } from 'react-router';
import { NAV_GROUPS, NAV_ITEMS } from '@/app/navigation';
import { PageHeader } from '@/components/PageHeader';
import './MorePage.css';

/** Phone-only page listing every section, grouped like the laptop sidebar. */
export function MorePage() {
  return (
    <>
      <PageHeader title="Everything" />
      {NAV_GROUPS.map((group) => (
        <section key={group.id} className="more-group">
          <h2>{group.label}</h2>
          <div className="more-grid">
            {NAV_ITEMS.filter((item) => item.group === group.id).map(
              ({ path, label, icon: Icon }) => (
                <Link key={path} to={`/${path}`} className="more-tile">
                  <Icon size={22} aria-hidden />
                  <span>{label}</span>
                </Link>
              ),
            )}
          </div>
        </section>
      ))}
    </>
  );
}
