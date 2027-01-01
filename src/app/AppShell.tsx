import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { useAppStore } from '@/store';
import { Outlet, useLocation } from 'react-router';
import { BottomNav } from './BottomNav';
import { QuickCreate } from './QuickCreate';
import { Sidebar } from './Sidebar';
import './AppShell.css';
import { Cheers } from '@/features/celebrate/Cheers';
import { SearchSheet } from '@/features/search/SearchSheet';
import { ShortcutsHelp } from '@/features/search/ShortcutsHelp';
import { useShortcuts } from '@/features/search/useShortcuts';
import { UndoBar } from '@/features/undo/UndoBar';
import { ReminderWatcher } from '@/features/reminders/ReminderWatcher';
import { PageGate } from '@/features/lock/PageGate';

/** Layout for every page: sidebar on laptops, bottom bar on phones. */
export function AppShell() {
  const [creating, setCreating] = useState(false);
  const close = useCallback(() => setCreating(false), []);
  const open = () => setCreating(true);
  const [searching, setSearching] = useState(false);
  const [helping, setHelping] = useState(false);
  const actions = useMemo(
    () => ({
      search: () => setSearching(true),
      create: () => setCreating(true),
      help: () => setHelping(true),
    }),
    [],
  );
  useShortcuts(actions);
  // Going to another page closes search, quick create and the shortcuts list
  const { pathname } = useLocation();
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setSearching(false);
    setCreating(false);
    setHelping(false);
  }
  const textSize = useAppStore((s) => s.settings.textSize ?? 'normal');
  const density = useAppStore((s) => s.settings.density ?? 'normal');
  useEffect(() => {
    document.documentElement.dataset.text = textSize;
    document.documentElement.dataset.density = density;
  }, [textSize, density]);

  return (
    <div className="shell">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Sidebar onCreate={open} onSearch={() => setSearching(true)} />
      <main id="main" className="shell-main" tabIndex={-1}>
        <Suspense fallback={<div className="page-loading" aria-busy="true" />}>
          <PageGate>
            <Outlet />
          </PageGate>
        </Suspense>
      </main>
      <BottomNav onCreate={open} />
      <QuickCreate open={creating} onClose={close} />
      <Cheers />
      <UndoBar />
      <ReminderWatcher />
      <SearchSheet open={searching} onClose={() => setSearching(false)} />
      <ShortcutsHelp open={helping} onClose={() => setHelping(false)} />
    </div>
  );
}
