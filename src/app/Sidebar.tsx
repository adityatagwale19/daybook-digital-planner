import { NavLink } from 'react-router';
import { NAV_GROUPS, NAV_ITEMS } from './navigation';
import { Logo } from '@/components/Logo';

export function Sidebar() {
  return (
    <nav className="sidebar" aria-label="Main">
      <div className="sidebar-brand">
        <Logo />
        <span>Daybook</span>
      </div>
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
