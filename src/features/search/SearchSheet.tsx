import { useAppStore } from '@/store';
import { useLockStore } from '@/features/lock/lockStore';
import { Fragment, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { CornerDownLeft, Plus, Search, X } from 'lucide-react';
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
import { today } from '@/lib/date';
import { offerUndo } from '@/features/undo/undoStore';
import './SearchSheet.css';

interface Hit {
  kind: string;
  title: string;
  detail: string;
  to: string;
  /** Higher is a better match. */
  score: number;
}

/*
 * One search box for the whole planner: pages, tasks, notes, diary, ideas, goals, habits,
 * lists and books. Everything is searched on this device; nothing is sent anywhere.
 */
const NONE: string[] = [];
const KIND_ORDER = ['Page', 'Task', 'Goal', 'Habit', 'Note', 'List', 'Idea', 'Book', 'Diary'];
const KIND_LABEL: Record<string, string> = {
  Page: 'Pages',
  Task: 'Tasks',
  Goal: 'Goals',
  Habit: 'Habits',
  Note: 'Notes',
  List: 'Lists',
  Idea: 'Ideas',
  Book: 'Books',
  Diary: 'Diary',
};
const QUICK = ['today', 'todo', 'calendar', 'habits', 'money', 'manifesto'];

const iconFor = (to: string) =>
  NAV_ITEMS.find((n) => `/${n.path}` === to.split('?')[0])?.icon ?? Search;
const fmtDate = (d: string | null) =>
  d ? new Date(`${d}T00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '';

/** Shows the matched part of a title highlighted. */
function Marked({ text, term }: { text: string; term: string }): ReactNode {
  const i = term ? text.toLowerCase().indexOf(term) : -1;
  if (i < 0) return text;
  return (
    <>
      {text.slice(0, i)}
      <mark>{text.slice(i, i + term.length)}</mark>
      {text.slice(i + term.length)}
    </>
  );
}

function addTaskFromSearch(title: string) {
  const t = useTasksStore.getState().addTask({ title, due: today() });
  offerUndo(`Added “${title}” to today`, () => useTasksStore.getState().removeTask(t.id));
}

export function SearchSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Sheet open={open} title="Search everything" onClose={onClose} className="sheet-search" bare>
      {open && <SearchBody onClose={onClose} />}
    </Sheet>
  );
}

function SearchBody({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  // The dialog puts focus on its first button; move it to the search box.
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
  const term = q.trim().toLowerCase();

  const hits = useMemo(() => {
    if (!term) return [];
    // Title starting with the words scores best, then title containing them, then details
    const rank = (title: string, ...rest: string[]) => {
      const t = title.toLowerCase();
      if (t.startsWith(term)) return 3;
      if (t.includes(` ${term}`)) return 2.5;
      if (t.includes(term)) return 2;
      return rest.some((r) => r?.toLowerCase().includes(term)) ? 1 : 0;
    };
    const snip = (text: string) => {
      const i = text.toLowerCase().indexOf(term);
      return i < 0
        ? text.slice(0, 80)
        : `${i > 20 ? '…' : ''}${text.slice(Math.max(0, i - 20), i + 60)}`;
    };
    const pages: Hit[] = NAV_ITEMS.map((p) => ({
      kind: 'Page',
      title: p.label,
      detail: p.blurb,
      to: `/${p.path}`,
      score: rank(p.label, p.blurb),
    }));
    // Content needs two letters, so one letter only jumps to pages
    const content: Hit[] =
      term.length < 2
        ? []
        : [
            ...tasks.map((t) => ({
              kind: 'Task',
              title: t.title,
              detail: t.done ? 'Done' : t.due ? `Due ${fmtDate(t.due)}` : 'No date',
              to: '/todo',
              score: rank(t.title, t.notes, t.tag),
            })),
            ...notes.map((n) => ({
              kind: 'Note',
              title: n.title || 'Untitled note',
              detail: snip(n.body),
              to: '/notes',
              score: rank(n.title, n.body),
            })),
            ...Object.entries(diary).map(([d, e]) => ({
              kind: 'Diary',
              title: new Date(`${d}T00:00`).toLocaleDateString('en-IN', {
                weekday: 'short',
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              }),
              detail: snip(e.text),
              to: '/diary',
              score: e.text.toLowerCase().includes(term) ? 1 : 0,
            })),
            ...ideas.map((i) => ({
              kind: 'Idea',
              title: i.text.slice(0, 70),
              detail: i.tag ? `#${i.tag}` : '',
              to: '/ideas',
              score: rank(i.text, i.tag),
            })),
            ...goals.map((g) => ({
              kind: 'Goal',
              title: g.title,
              detail: g.why,
              to: '/goals',
              score: rank(g.title, g.why, ...g.milestones.map((m) => m.title)),
            })),
            ...habits.map((h) => ({
              kind: 'Habit',
              title: `${h.icon} ${h.name}`,
              detail: h.archived ? 'Archived' : '',
              to: '/habits',
              score: rank(h.name),
            })),
            ...lists.map((l) => ({
              kind: 'List',
              title: `${l.emoji} ${l.name}`,
              detail: `${l.items.length} items`,
              to: '/lists',
              score: rank(l.name, ...l.items.map((i) => i.text)),
            })),
            ...books.map((b) => ({
              kind: 'Book',
              title: b.title,
              detail: b.author,
              to: '/books',
              score: rank(b.title, b.author),
            })),
          ];
    // Content from locked pages stays hidden until that page is opened with the PIN
    const hidden = (h: Hit) =>
      h.kind !== 'Page' &&
      hasPin &&
      locked.includes(h.to.slice(1)) &&
      !openPages.includes(h.to.slice(1));
    const found = [...pages, ...content].filter((h) => h.score > 0 && !hidden(h));
    // Group by kind, best matches first inside each group, a few per group
    return KIND_ORDER.flatMap((k) =>
      found
        .filter((h) => h.kind === k)
        .sort((a, b) => b.score - a.score)
        .slice(0, k === 'Page' ? 5 : 6),
    );
  }, [term, tasks, notes, diary, ideas, goals, habits, lists, books, locked, openPages, hasPin]);

  const quick: Hit[] = QUICK.map((p) => NAV_ITEMS.find((n) => n.path === p))
    .filter((n) => n !== undefined)
    .map((n) => ({ kind: 'Page', title: n.label, detail: n.blurb, to: `/${n.path}`, score: 1 }));
  const shown = term ? hits : quick;
  // With words typed, the last row offers to add them as a task
  const canAdd = term.length >= 2;
  const rows = shown.length + (canAdd ? 1 : 0);

  useEffect(() => {
    list.current?.querySelector('[data-active="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const open = (h: Hit) => {
    onClose();
    navigate(h.to);
  };
  const choose = (i: number) => {
    if (i < shown.length) open(shown[i]);
    else if (canAdd) {
      addTaskFromSearch(q.trim());
      onClose();
    }
  };

  return (
    <div className="search">
      <div className="search-bar">
        <Search size={20} aria-hidden />
        <input
          ref={input}
          type="text"
          inputMode="search"
          enterKeyHint="go"
          autoComplete="off"
          spellCheck={false}
          value={q}
          placeholder="Search tasks, notes, goals, pages…"
          aria-label="Search everything"
          role="combobox"
          aria-expanded={rows > 0}
          aria-controls="search-results"
          aria-activedescendant={rows ? `search-row-${Math.min(active, rows - 1)}` : undefined}
          onChange={(e) => {
            setQ(e.target.value);
            setActive(0);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              // Escape clears first, then closes
              e.preventDefault();
              if (q) setQ('');
              else onClose();
            } else if (e.key === 'ArrowDown') {
              e.preventDefault();
              setActive((a) => (rows ? (a + 1) % rows : 0));
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              setActive((a) => (rows ? (a - 1 + rows) % rows : 0));
            } else if (e.key === 'Enter' && rows) {
              e.preventDefault();
              choose(Math.min(active, rows - 1));
            }
          }}
        />
        {q ? (
          <button
            type="button"
            className="search-clear"
            aria-label="Clear search"
            onClick={() => {
              setQ('');
              input.current?.focus();
            }}
          >
            <X size={16} />
          </button>
        ) : (
          <button type="button" className="search-close" onClick={onClose}>
            Close
          </button>
        )}
      </div>

      <div
        className="search-results"
        id="search-results"
        role="listbox"
        aria-label="Results"
        ref={list}
      >
        {!term && <p className="search-group">Jump to</p>}
        {term && hits.length === 0 && (
          <p className="search-empty">
            Nothing matches “{q.trim()}”
            {term.length < 2 ? '. Type one more letter to search your notes and tasks.' : '.'}
          </p>
        )}
        {shown.map((h, i) => {
          const Icon = iconFor(h.to);
          const newGroup = term && (i === 0 || shown[i - 1].kind !== h.kind);
          return (
            <Fragment key={`${h.kind}-${h.to}-${h.title}-${i}`}>
              {newGroup && <p className="search-group">{KIND_LABEL[h.kind] ?? h.kind}</p>}
              <button
                type="button"
                id={`search-row-${i}`}
                role="option"
                aria-selected={i === active}
                data-active={i === active}
                className="search-row"
                onMouseMove={() => setActive(i)}
                onClick={() => open(h)}
              >
                <span className="search-icon" aria-hidden>
                  <Icon size={16} />
                </span>
                <span className="search-text">
                  <b>
                    <Marked text={h.title} term={term} />
                  </b>
                  {h.detail && <small>{h.detail}</small>}
                </span>
                {i === active && <CornerDownLeft size={14} className="search-enter" aria-hidden />}
              </button>
            </Fragment>
          );
        })}
        {canAdd && (
          <button
            type="button"
            id={`search-row-${shown.length}`}
            role="option"
            aria-selected={active === shown.length}
            data-active={active === shown.length}
            className="search-row search-add"
            onMouseMove={() => setActive(shown.length)}
            onClick={() => choose(shown.length)}
          >
            <span className="search-icon" aria-hidden>
              <Plus size={16} />
            </span>
            <span className="search-text">
              <b>Add “{q.trim()}” as a task for today</b>
            </span>
          </button>
        )}
      </div>

      <p className="search-keys" aria-hidden>
        <span>
          <kbd>↑</kbd>
          <kbd>↓</kbd> move
        </span>
        <span>
          <kbd>↵</kbd> open
        </span>
        <span>
          <kbd>esc</kbd> close
        </span>
        <span className="search-keys-tip">
          Press <kbd>/</kbd> anywhere to search
        </span>
      </p>
    </div>
  );
}
