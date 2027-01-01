import { lazy } from 'react';
import { createHashRouter, Navigate } from 'react-router';
import { AppShell } from './AppShell';
import { NAV_ITEMS } from './navigation';
import { ComingSoon } from '@/components/ComingSoon';
import { MorePage } from '@/features/more/MorePage';
import { TodayPage } from '@/features/today/TodayPage';

/*
 * Today loads with the app. Every other page is split into its own file and
 * loaded the first time it is opened, which keeps the first load small.
 */
const page = <K extends string>(load: () => Promise<Record<K, React.ComponentType>>, name: K) =>
  lazy(() => load().then((m) => ({ default: m[name] })));

const TodoPage = page(() => import('@/features/todo/TodoPage'), 'TodoPage');
const CalendarPage = page(() => import('@/features/calendar/CalendarPage'), 'CalendarPage');
const HabitsPage = page(() => import('@/features/habits/HabitsPage'), 'HabitsPage');
const FocusPage = page(() => import('@/features/focus/FocusPage'), 'FocusPage');
const NotesPage = page(() => import('@/features/notes/NotesPage'), 'NotesPage');
const DiaryPage = page(() => import('@/features/diary/DiaryPage'), 'DiaryPage');
const GoalsPage = page(() => import('@/features/goals/GoalsPage'), 'GoalsPage');
const VisionPage = page(() => import('@/features/vision/VisionPage'), 'VisionPage');
const MoneyPage = page(() => import('@/features/money/MoneyPage'), 'MoneyPage');
const ListsPage = page(() => import('@/features/lists/ListsPage'), 'ListsPage');
const WorkPage = page(() => import('@/features/work/WorkPage'), 'WorkPage');
const StudyPage = page(() => import('@/features/progress/StudyPage'), 'StudyPage');
const LearningPage = page(() => import('@/features/progress/LearningPage'), 'LearningPage');
const FitnessPage = page(() => import('@/features/fitness/FitnessPage'), 'FitnessPage');
const BreakFreePage = page(() => import('@/features/breakfree/BreakFreePage'), 'BreakFreePage');
const CreatorPage = page(() => import('@/features/creator/CreatorPage'), 'CreatorPage');
const LeadPage = page(() => import('@/features/lead/LeadPage'), 'LeadPage');
const AboutMePage = page(() => import('@/features/aboutme/AboutMePage'), 'AboutMePage');
const YearPage = page(() => import('@/features/year/YearPage'), 'YearPage');
const AssistantPage = page(() => import('@/features/assistant/AssistantPage'), 'AssistantPage');
const BooksPage = page(() => import('@/features/books/BooksPage'), 'BooksPage');
const ReviewPage = page(() => import('@/features/review/ReviewPage'), 'ReviewPage');
const SelfCarePage = page(() => import('@/features/selfcare/SelfCarePage'), 'SelfCarePage');
const RulesPage = page(() => import('@/features/rules/RulesPage'), 'RulesPage');
const ManifestPage = page(() => import('@/features/manifest/ManifestPage'), 'ManifestPage');
const RemindersPage = page(() => import('@/features/reminders/RemindersPage'), 'RemindersPage');
const RoadmapsPage = page(() => import('@/features/roadmaps/RoadmapsPage'), 'RoadmapsPage');
const InsightsPage = page(() => import('@/features/insights/InsightsPage'), 'InsightsPage');
const ManifestoPage = page(() => import('@/features/manifesto/ManifestoPage'), 'ManifestoPage');
const ClarityPage = page(() => import('@/features/clarity/ClarityPage'), 'ClarityPage');
const IdeasPage = page(() => import('@/features/ideas/IdeasPage'), 'IdeasPage');
const TimelinePage = page(() => import('@/features/timeline/TimelinePage'), 'TimelinePage');
const CarouselPage = page(() => import('@/features/carousel/CarouselPage'), 'CarouselPage');
const SettingsPage = page(() => import('@/features/settings/SettingsPage'), 'SettingsPage');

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
  money: <MoneyPage />,
  lists: <ListsPage />,
  work: <WorkPage />,
  study: <StudyPage />,
  learn: <LearningPage />,
  fitness: <FitnessPage />,
  'break-free': <BreakFreePage />,
  creator: <CreatorPage />,
  lead: <LeadPage />,
  'about-me': <AboutMePage />,
  year: <YearPage />,
  books: <BooksPage />,
  review: <ReviewPage />,
  assistant: <AssistantPage />,
  selfcare: <SelfCarePage />,
  rules: <RulesPage />,
  manifest: <ManifestPage />,
  ideas: <IdeasPage />,
  clarity: <ClarityPage />,
  manifesto: <ManifestoPage />,
  insights: <InsightsPage />,
  roadmaps: <RoadmapsPage />,
  reminders: <RemindersPage />,
  timeline: <TimelinePage />,
  carousel: <CarouselPage />,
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
