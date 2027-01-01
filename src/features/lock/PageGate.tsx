import type { ReactNode } from 'react';
import { useLocation } from 'react-router';
import { NAV_ITEMS } from '@/app/navigation';
import { useAppStore } from '@/store';
import { LockScreen } from './LockScreen';
import { useLockStore } from './lockStore';

const NONE: string[] = [];

/** Asks for the PIN before showing a page the person chose to lock. */
export function PageGate({ children }: { children: ReactNode }) {
  const path = useLocation().pathname.split('/')[1] ?? '';
  const locked = useAppStore((s) => s.settings.lockedPages ?? NONE);
  const hasPin = useAppStore((s) => s.security.pin !== null);
  const open = useLockStore((s) => s.openPages);
  const openPage = useLockStore((s) => s.openPage);

  if (!hasPin || !locked.includes(path) || open.includes(path)) return children;
  const label = NAV_ITEMS.find((n) => n.path === path)?.label ?? 'This page';
  return <LockScreen key={path} page={label} onUnlock={() => openPage(path)} />;
}
