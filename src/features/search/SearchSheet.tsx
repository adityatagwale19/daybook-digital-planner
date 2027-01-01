import { useAppStore } from '@/store';
import { useLockStore } from '@/features/lock/lockStore';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { Search } from 'lucide-react';
import { NAV_ITEMS } from '@/app/navigation';
import { Sheet } from '@/components/Sheet';
import { useBooks } from '@/features/books/booksStore';
import { useDiaryStore } from '@/features/diary/diaryStore';
import { useGoalsStore } from '@/features/goals/goalsStore';
import { useHabitsStore } from '@/features/habits/habitsStore';
import { useIdeas } from '@/features/ideas/ideasStore';
import { useListsStore } from '@/features/lists/listsStore';
import { useNotesStore } from '@/features/notes/notesStore';
import { useTasksStore } from '@/features/tasks/tasksStore';
import './SearchSheet.css';

interface Hit {
  kind: string;
  title: string;
  detail: string;
  to: string;
}

/*
 * One search box for the whole planner: pages, tasks, notes, diary, ideas, goals, habits,
 * lists and books. Everything is searched on this device; nothing is sent anywhere.
 */
const NONE: string[] = [];

export function SearchSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Sheet open={open} title="Search everything" onClose={onClose}>
      {open && <SearchBody onClose={onClose} />}
    </Sheet>
  );
}

function SearchBody({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const input = useRef<HTMLInputElement>(null);
  // The dialog puts focus on its close button first; move it to the search box.
  useEffect(() => {
    const t = setTimeout(() => input.current?.focus(), 30);
    return () => clearTimeout(t);
  }, []);
  const tasks = useTasksStore((s) => s.tasks);
  const notes = useNotesStore((s) => s.notes);
  const diary = useDiaryStore((s) => s.entries);
  const ideas = useIdeas((s) => s.items);
  const goals = useGoalsStore((s) => s.goals);
  const habits = useHabitsStore((s) => s.habits);
  const lists = useListsStore((s) => s.items);
  const books = useBooks((s) => s.items);
  const locked = useAppStore((s) => s.settings.lockedPages ?? NONE);
  const hasPin = useAppStore((s) => s.security.pin !== null);
  const openPages = useLockStore((s) => s.openPages);

  const hits = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (term.length < 2) return [];
    const has = (...parts: string[]) => parts.some((p) => p?.toLowerCase().includes(term));
    const snip = (text: string) => {
      const i = text.toLowerCase().indexOf(term);
      return i < 0
        ? text.slice(0, 80)
        : `${i > 20 ? '…' : ''}${text.slice(Math.max(0, i - 20), i + 60)}`;
    };
    const all: Hit[] = [
      ...NAV_ITEMS.filter((p) => has(p.label, p.blurb)).map((p) => ({
        kind: 'Page',
        title: p.label,
        detail: p.blurb,
        to: `/${p.path}`,
      })),
      ...tasks
        .filter((t) => has(t.title, t.notes))
        .map((t) => ({
          kind: 'Task',
          title: t.title,
          detail: t.done ? 'Done' : (t.due ?? 'No date'),
          to: '/todo',
        })),
      ...notes
        .filter((n) => has(n.title, n.body))
        .map((n) => ({
          kind: 'Note',
          title: n.title || 'Untitled note',
          detail: snip(n.body),
          to: '/notes',
        })),
      ...Object.entries(diary)
        .filter(([, e]) => has(e.text))
        .map(([d, e]) => ({ kind: 'Diary', title: d, detail: snip(e.text), to: '/diary' })),
      ...ideas
        .filter((i) => has(i.text, i.tag))
        .map((i) => ({
          kind: 'Idea',
          title: i.text.slice(0, 70),
          detail: i.tag ? `#${i.tag}` : '',
          to: '/ideas',
        })),
      ...goals
        .filter((g) => has(g.title, g.why, ...g.milestones.map((m) => m.title)))
        .map((g) => ({ kind: 'Goal', title: g.title, detail: g.why, to: '/goals' })),
      ...habits
        .filter((h) => has(h.name))
        .map((h) => ({ kind: 'Habit', title: `${h.icon} ${h.name}`, detail: '', to: '/habits' })),
      ...lists
        .filter((l) => has(l.name, ...l.items.map((i) => i.text)))
        .map((l) => ({
          kind: 'List',
          title: `${l.emoji} ${l.name}`,
          detail: `${l.items.length} items`,
          to: '/lists',
        })),
      ...books
        .filter((b) => has(b.title, b.author))
        .map((b) => ({ kind: 'Book', title: b.title, detail: b.author, to: '/books' })),
    ];
    // Content from locked pages stays hidden until that page is opened with the PIN
    const hidden = (h: Hit) =>
      h.kind !== 'Page' &&
      hasPin &&
      locked.includes(h.to.slice(1)) &&
      !openPages.includes(h.to.slice(1));
    return all.filter((h) => !hidden(h)).slice(0, 40);
  }, [q, tasks, notes, diary, ideas, goals, habits, lists, books, locked, openPages, hasPin]);

  return (
    <div className="search">
      <label className="more-search">
        <Search size={18} aria-hidden />
        <input
          ref={input}
          type="search"
          value={q}
          placeholder="Tasks, notes, diary, ideas, goals…"
          aria-label="Search everything"
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => {
            // Escape closes search in one press, even with text typed
            if (e.key === 'Escape') {
              e.preventDefault();
              onClose();
            }
          }}
        />
      </label>
      {q.trim().length >= 2 && hits.length === 0 && (
        <p className="settings-note">Nothing found for “{q}”.</p>
      )}
      {q.trim().length < 2 && (
        <p className="settings-note">Type two letters or more. Tip: press / anywhere to search.</p>
      )}
      <ul className="search-hits">
        {hits.map((h, i) => (
          <li key={i}>
            <button
              type="button"
              onClick={() => {
                onClose();
                navigate(h.to);
              }}
            >
              <span className="chip">{h.kind}</span>
              <span className="search-text">
                <b>{h.title}</b>
                {h.detail && <small>{h.detail}</small>}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
