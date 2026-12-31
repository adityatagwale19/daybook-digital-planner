import {
  BookHeart,
  BookOpen,
  Library,
  Bot,
  Briefcase,
  CalendarDays,
  CalendarRange,
  CheckSquare,
  Clapperboard,
  ClipboardCheck,
  Dumbbell,
  Flag,
  GraduationCap,
  House,
  Image,
  List,
  type LucideIcon,
  NotebookPen,
  Repeat,
  Settings,
  Shield,
  Timer,
  UserRound,
  Users,
  Wallet,
} from 'lucide-react';
import type { StickerName } from '@/components/Sticker';

export type NavGroup = 'plan' | 'life' | 'dream' | 'assist' | 'system';

export interface NavItem {
  /** URL path, also used as the id. */
  path: string;
  label: string;
  icon: LucideIcon;
  group: NavGroup;
  /** Roadmap day this page is rebuilt on (shown on placeholder pages). */
  day: number;
  /** Sticker shown next to the page title. */
  sticker: StickerName;
  /** The page's own festival colour, used for its icon in menus. */
  color: string;
}

export const NAV_ITEMS: NavItem[] = [
  {
    path: 'today',
    label: 'Today',
    icon: House,
    group: 'plan',
    day: 3,
    sticker: 'sun',
    color: '#FF8A1F',
  },
  {
    path: 'todo',
    label: 'To-do',
    icon: CheckSquare,
    group: 'plan',
    day: 3,
    sticker: 'list',
    color: '#1E9E5A',
  },
  {
    path: 'calendar',
    label: 'Calendar',
    icon: CalendarDays,
    group: 'plan',
    day: 4,
    sticker: 'calendar',
    color: '#E62E6E',
  },
  {
    path: 'habits',
    label: 'Habits',
    icon: Repeat,
    group: 'plan',
    day: 4,
    sticker: 'flame',
    color: '#F2367A',
  },
  {
    path: 'focus',
    label: 'Focus',
    icon: Timer,
    group: 'plan',
    day: 4,
    sticker: 'timer',
    color: '#FF5C3A',
  },
  {
    path: 'notes',
    label: 'Notes',
    icon: NotebookPen,
    group: 'plan',
    day: 5,
    sticker: 'bulb',
    color: '#F29A0C',
  },
  {
    path: 'review',
    label: 'Weekly review',
    icon: ClipboardCheck,
    group: 'plan',
    day: 9,
    sticker: 'trophy',
    color: '#F29A0C',
  },
  {
    path: 'lists',
    label: 'Lists',
    icon: List,
    group: 'plan',
    day: 7,
    sticker: 'check',
    color: '#1E9E5A',
  },
  {
    path: 'money',
    label: 'Money',
    icon: Wallet,
    group: 'life',
    day: 6,
    sticker: 'piggy',
    color: '#E62E6E',
  },
  {
    path: 'work',
    label: 'Work',
    icon: Briefcase,
    group: 'life',
    day: 7,
    sticker: 'briefcase',
    color: '#6B3FE0',
  },
  {
    path: 'study',
    label: 'Study',
    icon: GraduationCap,
    group: 'life',
    day: 7,
    sticker: 'cap',
    color: '#3A3780',
  },
  {
    path: 'fitness',
    label: 'Fitness',
    icon: Dumbbell,
    group: 'life',
    day: 7,
    sticker: 'dumbbell',
    color: '#FF5C3A',
  },
  {
    path: 'books',
    label: 'Bookshelf',
    icon: Library,
    group: 'life',
    day: 9,
    sticker: 'book',
    color: '#0A8F94',
  },
  {
    path: 'diary',
    label: 'Diary',
    icon: BookHeart,
    group: 'life',
    day: 5,
    sticker: 'notebook',
    color: '#E62E6E',
  },
  {
    path: 'creator',
    label: 'Creator studio',
    icon: Clapperboard,
    group: 'life',
    day: 8,
    sticker: 'camera',
    color: '#8B5CF6',
  },
  {
    path: 'lead',
    label: 'Lead',
    icon: Users,
    group: 'life',
    day: 8,
    sticker: 'compass',
    color: '#3A6DF0',
  },
  {
    path: 'break-free',
    label: 'Break free',
    icon: Shield,
    group: 'life',
    day: 8,
    sticker: 'shield',
    color: '#0A8F94',
  },
  {
    path: 'year',
    label: 'My year',
    icon: CalendarRange,
    group: 'dream',
    day: 9,
    sticker: 'sparkle',
    color: '#FF8A1F',
  },
  {
    path: 'goals',
    label: 'Goals',
    icon: Flag,
    group: 'dream',
    day: 5,
    sticker: 'mountain',
    color: '#3A6DF0',
  },
  {
    path: 'vision',
    label: 'Vision board',
    icon: Image,
    group: 'dream',
    day: 5,
    sticker: 'star',
    color: '#F29A0C',
  },
  {
    path: 'about-me',
    label: 'Who I’m becoming',
    icon: UserRound,
    group: 'dream',
    day: 8,
    sticker: 'heart',
    color: '#E62E6E',
  },
  {
    path: 'assistant',
    label: 'Ask Daybook',
    icon: Bot,
    group: 'assist',
    day: 10,
    sticker: 'chat',
    color: '#6B3FE0',
  },
  {
    path: 'learn',
    label: 'Learning',
    icon: BookOpen,
    group: 'life',
    day: 7,
    sticker: 'rocket',
    color: '#6B3FE0',
  },
  {
    path: 'settings',
    label: 'Settings',
    icon: Settings,
    group: 'system',
    day: 2,
    sticker: 'gear',
    color: '#6B6890',
  },
];

export const NAV_GROUPS: { id: NavGroup; label: string }[] = [
  { id: 'plan', label: 'Plan' },
  { id: 'life', label: 'Life' },
  { id: 'dream', label: 'Dream' },
  { id: 'assist', label: 'Assistant' },
  { id: 'system', label: 'Settings' },
];

/** The four tabs in the phone bar. The + button sits in the middle. */
export const TAB_PATHS = ['today', 'todo', 'calendar', 'more'] as const;

export const navItem = (path: string) => NAV_ITEMS.find((item) => item.path === path);

/** Pages that can never be hidden, so the app always stays usable. */
export const ALWAYS_SHOWN = ['today', 'todo', 'calendar', 'settings'];

/** The menu items the user has not hidden. */
export function visibleItems(hidden: string[]): NavItem[] {
  return NAV_ITEMS.filter(
    (item) => ALWAYS_SHOWN.includes(item.path) || !hidden.includes(item.path),
  );
}
