import { Suspense, useCallback, useState } from 'react';
import { Outlet } from 'react-router';
import { BottomNav } from './BottomNav';
import { QuickCreate } from './QuickCreate';
import { Sidebar } from './Sidebar';
import './AppShell.css';
import { Cheers } from '@/features/celebrate/Cheers';

/** Layout for every page: sidebar on laptops, bottom bar on phones. */
export function AppShell() {
  const [creating, setCreating] = useState(false);
  const close = useCallback(() => setCreating(false), []);
  const open = () => setCreating(true);

  return (
    <div className="shell">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Sidebar onCreate={open} />
      <main id="main" className="shell-main" tabIndex={-1}>
        <Suspense fallback={<div className="page-loading" aria-busy="true" />}>
          <Outlet />
        </Suspense>
      </main>
      <BottomNav onCreate={open} />
      <QuickCreate open={creating} onClose={close} />
      <Cheers />
    </div>
  );
}
