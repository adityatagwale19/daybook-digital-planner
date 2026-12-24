import { NavLink } from 'react-router';
import { CalendarDays, CheckSquare, House, LayoutGrid, Plus } from 'lucide-react';

const TABS = [
  { path: 'today', label: 'Today', icon: House },
  { path: 'todo', label: 'To-do', icon: CheckSquare },
  { path: 'calendar', label: 'Calendar', icon: CalendarDays },
  { path: 'more', label: 'More', icon: LayoutGrid },
];

interface Props {
  onCreate: () => void;
}

export function BottomNav({ onCreate }: Props) {
  const [left, right] = [TABS.slice(0, 2), TABS.slice(2)];

  const tab = ({ path, label, icon: Icon }: (typeof TABS)[number]) => (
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
