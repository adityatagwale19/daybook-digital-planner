import { NavLink } from 'react-router';
import { NAV_GROUPS, visibleItems } from './navigation';
import { useAppStore } from '@/store';
import { Plus, Search } from 'lucide-react';
import { Logo } from '@/components/Logo';

interface Props {
  onCreate: () => void;
  onSearch: () => void;
}

export function Sidebar({ onCreate, onSearch }: Props) {
  const items = visibleItems(useAppStore((s) => s.settings.hiddenPages));
  return (
    <nav className="sidebar" aria-label="Main">
      <div className="sidebar-brand">
        <Logo />
        <span>Daybook</span>
      </div>
      <button type="button" className="sidebar-new" onClick={onCreate}>
        <Plus size={18} aria-hidden />
        New
      </button>
      <button type="button" className="sidebar-search" onClick={onSearch}>
        <Search size={16} aria-hidden />
        Search
        <kbd>/</kbd>
      </button>
      {NAV_GROUPS.filter((g) => items.some((i) => i.group === g.id)).map((group) => (
        <div key={group.id} className="sidebar-group">
          <p className="sidebar-label">{group.label}</p>
          {items
            .filter((item) => item.group === group.id)
            .map(({ path, label, icon: Icon, color }) => (
              <NavLink
                key={path}
                to={`/${path}`}
                className="sidebar-link"
                style={{ '--item': color } as React.CSSProperties}
              >
                <span className="nav-icon">
                  <Icon size={16} aria-hidden />
                </span>
                {label}
              </NavLink>
            ))}
        </div>
      ))}
    </nav>
  );
}
