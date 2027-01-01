import { NavLink } from 'react-router';
import { LayoutGrid, Plus, type LucideIcon } from 'lucide-react';
import { useAppStore } from '@/store';
import { DEFAULT_TABS, navItem } from './navigation';

interface Tab {
  path: string;
  label: string;
  icon: LucideIcon;
}

interface Props {
  onCreate: () => void;
}

export function BottomNav({ onCreate }: Props) {
  const chosen = useAppStore((s) => s.settings.tabs) ?? DEFAULT_TABS;
  const tabs: Tab[] = [
    ...chosen
      .map(navItem)
      .filter((i) => i !== undefined)
      .slice(0, 3)
      .map((i) => ({ path: i.path, label: i.label.split(' ')[0], icon: i.icon })),
    { path: 'more', label: 'More', icon: LayoutGrid },
  ];
  const [left, right] = [tabs.slice(0, 2), tabs.slice(2)];

  const tab = ({ path, label, icon: Icon }: Tab) => (
    <NavLink key={path} to={`/${path}`} className="tab">
      <Icon size={20} aria-hidden />
      <span>{label}</span>
    </NavLink>
  );

  return (
    <nav className="bottom-nav" aria-label="Main">
      {left.map(tab)}
      <button type="button" className="tab-plus" aria-label="Create" onClick={onCreate}>
        <Plus size={26} aria-hidden />
      </button>
      {right.map(tab)}
    </nav>
  );
}
