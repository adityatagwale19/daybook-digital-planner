import { createHashRouter, Navigate } from 'react-router';
import { AppShell } from './AppShell';
import { NAV_ITEMS } from './navigation';
import { ComingSoon } from '@/components/ComingSoon';
import { CalendarPage } from '@/features/calendar/CalendarPage';
import { DiaryPage } from '@/features/diary/DiaryPage';
import { FocusPage } from '@/features/focus/FocusPage';
import { GoalsPage } from '@/features/goals/GoalsPage';
import { HabitsPage } from '@/features/habits/HabitsPage';
import { NotesPage } from '@/features/notes/NotesPage';
import { MorePage } from '@/features/more/MorePage';
import { SettingsPage } from '@/features/settings/SettingsPage';
import { VisionPage } from '@/features/vision/VisionPage';
import { TodayPage } from '@/features/today/TodayPage';
import { TodoPage } from '@/features/todo/TodoPage';

/** Pages that are already rebuilt. Everything else shows a placeholder. */
const BUILT: Record<string, React.ReactNode> = {
  today: <TodayPage />,
  todo: <TodoPage />,
  calendar: <CalendarPage />,
  habits: <HabitsPage />,
  focus: <FocusPage />,
  notes: <NotesPage />,
  diary: <DiaryPage />,
  goals: <GoalsPage />,
  vision: <VisionPage />,
  settings: <SettingsPage />,
};

/*
 * Hash URLs (#/today) work on any static host, inside the Chrome extension
 * and when installed as an app, with no server rewrite rules.
 */
export const router = createHashRouter([
  {
    path: '/',
    element: <AppShell />,
    children: [
      { index: true, element: <Navigate to="/today" replace /> },
      { path: 'more', element: <MorePage /> },
      ...NAV_ITEMS.map((item) => ({
        path: item.path,
        element: BUILT[item.path] ?? <ComingSoon path={item.path} />,
      })),
      { path: '*', element: <Navigate to="/today" replace /> },
    ],
  },
]);
