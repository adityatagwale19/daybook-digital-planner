import { NavLink, useLocation } from 'react-router';
import { NAV_GROUPS, visibleItems } from './navigation';
import { useAppStore } from '@/store';
import { ChevronDown, Plus, Search, Star } from 'lucide-react';
import { Logo } from '@/components/Logo';

interface Props {
  onCreate: () => void;
  onSearch: () => void;
}

const NONE: string[] = [];

export function Sidebar({ onCreate, onSearch }: Props) {
  const items = visibleItems(useAppStore((s) => s.settings.hiddenPages));
  const pinned = useAppStore((s) => s.settings.pinnedPages) ?? NONE;
  const closed = useAppStore((s) => s.settings.closedGroups) ?? NONE;
  const update = useAppStore((s) => s.updateSettings);
  const here = useLocation().pathname.split('/')[1] || 'today';
  const pinnedItems = pinned
    .map((p) => items.find((i) => i.path === p))
    .filter((i) => i !== undefined);
  const link = ({ path, label, icon: Icon, color }: (typeof items)[number]) => (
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
  );
  return (
    <nav className="sidebar" aria-label="Main">
      <div className="sidebar-brand">
        <Logo />
        <span className="wordmark">
          daycraft<i>.</i>
        </span>
      </div>
      <button type="button" className="sidebar-new" onClick={onCreate}>
        <Plus size={18} aria-hidden />
        New
      </button>
      <button type="button" className="sidebar-search" onClick={onSearch} aria-keyshortcuts="/">
        <Search size={16} aria-hidden />
        Search…
        <kbd aria-hidden>/</kbd>
      </button>
      {pinnedItems.length > 0 && (
        <div className="sidebar-group">
          <p className="sidebar-label">
            <Star size={12} aria-hidden /> Pinned
          </p>
          {pinnedItems.map(link)}
        </div>
      )}
      {NAV_GROUPS.filter((g) => items.some((i) => i.group === g.id)).map((group) => {
        const list = items.filter((item) => item.group === group.id);
        // The group holding the open page always stays open
        const open = !closed.includes(group.id) || list.some((i) => i.path === here);
        return (
          <div key={group.id} className="sidebar-group">
            <button
              type="button"
              className="sidebar-label sidebar-toggle"
              aria-expanded={open}
              onClick={() =>
                update({
                  closedGroups: open ? [...closed, group.id] : closed.filter((g) => g !== group.id),
                })
              }
            >
              {group.label}
              <small>{list.length}</small>
              <ChevronDown size={14} aria-hidden />
            </button>
            {open && list.map(link)}
          </div>
        );
      })}
    </nav>
  );
}
