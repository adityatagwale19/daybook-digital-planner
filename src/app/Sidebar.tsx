import { NavLink } from 'react-router';
import { NAV_GROUPS, NAV_ITEMS } from './navigation';
import { Plus } from 'lucide-react';
import { Logo } from '@/components/Logo';

interface Props {
  onCreate: () => void;
}

export function Sidebar({ onCreate }: Props) {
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
      {NAV_GROUPS.map((group) => (
        <div key={group.id} className="sidebar-group">
          <p className="sidebar-label">{group.label}</p>
          {NAV_ITEMS.filter((item) => item.group === group.id).map(
            ({ path, label, icon: Icon }) => (
              <NavLink key={path} to={`/${path}`} className="sidebar-link">
                <Icon size={18} aria-hidden />
                {label}
              </NavLink>
            ),
          )}
        </div>
      ))}
    </nav>
  );
}
