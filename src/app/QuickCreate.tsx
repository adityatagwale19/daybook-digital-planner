import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router';
import {
  BookHeart,
  CalendarPlus,
  CheckSquare,
  Mic,
  NotebookPen,
  Repeat,
  Wallet,
  X,
} from 'lucide-react';
import './QuickCreate.css';

/** Things you can create from the + button. Each opens its page with a "new" form. */
const ACTIONS = [
  { id: 'task', label: 'Task', icon: CheckSquare, to: '/todo?new=task' },
  { id: 'event', label: 'Event', icon: CalendarPlus, to: '/calendar?new=event' },
  { id: 'expense', label: 'Expense', icon: Wallet, to: '/money?new=expense' },
  { id: 'habit', label: 'Habit', icon: Repeat, to: '/habits?new=habit' },
  { id: 'note', label: 'Note', icon: NotebookPen, to: '/notes?new=note' },
  { id: 'diary', label: 'Diary', icon: BookHeart, to: '/diary?new=entry' },
  { id: 'talk', label: 'Talk', icon: Mic, to: '/assistant?talk=1' },
];

interface Props {
  open: boolean;
  onClose: () => void;
}

/** A half-circle of create actions that fans out above the + button. */
export function QuickCreate({ open, onClose }: Props) {
  const navigate = useNavigate();
  const firstItem = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    firstItem.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const pick = (to: string) => {
    onClose();
    navigate(to);
  };

  return (
    <div className="qc-backdrop" onClick={onClose}>
      <div
        className="qc"
        role="menu"
        aria-label="Create"
        onClick={(e) => e.stopPropagation()}
        style={{ '--count': ACTIONS.length } as React.CSSProperties}
      >
        {ACTIONS.map(({ id, label, icon: Icon, to }, i) => (
          <button
            key={id}
            ref={i === 0 ? firstItem : undefined}
            type="button"
            role="menuitem"
            className="qc-item"
            style={{ '--i': i } as React.CSSProperties}
            onClick={() => pick(to)}
          >
            <span className="qc-icon">
              <Icon size={22} aria-hidden />
            </span>
            <span className="qc-label">{label}</span>
          </button>
        ))}
        <button type="button" className="qc-close" aria-label="Close" onClick={onClose}>
          <X size={26} aria-hidden />
        </button>
      </div>
    </div>
  );
}
