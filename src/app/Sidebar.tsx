import { NavLink } from 'react-router';
import { NAV_GROUPS, visibleItems } from './navigation';
import { useAppStore } from '@/store';
import { Plus } from 'lucide-react';
import { Logo } from '@/components/Logo';

interface Props {
  onCreate: () => void;
}

export function Sidebar({ onCreate }: Props) {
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
      {NAV_GROUPS.filter((g) => items.some((i) => i.group === g.id)).map((group) => (
        <div key={group.id} className="sidebar-group">
          <p className="sidebar-label">{group.label}</p>
          {items
            .filter((item) => item.group === group.id)
            .map(({ path, label, icon: Icon }) => (
              <NavLink key={path} to={`/${path}`} className="sidebar-link">
                <Icon size={18} aria-hidden />
                {label}
              </NavLink>
            ))}
        </div>
      ))}
    </nav>
  );
}
