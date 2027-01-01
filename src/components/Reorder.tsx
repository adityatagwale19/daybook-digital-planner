import { useEffect, useRef, useState, type ReactNode } from 'react';
import { GripVertical } from 'lucide-react';
import './Reorder.css';

interface Props<T extends { id: string }> {
  items: T[];
  /** Called once, when the drag ends, with the new order. */
  onReorder: (items: T[]) => void;
  children: (item: T) => ReactNode;
  label: (item: T) => string;
  className?: string;
}

const move = <T,>(list: T[], from: number, to: number) => {
  const next = [...list];
  const [it] = next.splice(from, 1);
  next.splice(to, 0, it);
  return next;
};

/**
 * A list you can put in any order. Drag the grip with a mouse or finger, or focus the grip
 * and use the up and down arrow keys. Rows move live while you drag.
 */
export function Reorder<T extends { id: string }>({
  items,
  onReorder,
  children,
  label,
  className,
}: Props<T>) {
  const list = useRef<HTMLUListElement>(null);
  const [drag, setDrag] = useState<{ id: string; order: T[] } | null>(null);
  const shown = drag?.order ?? items;

  // While dragging, follow the pointer anywhere on the page.
  useEffect(() => {
    if (!drag) return;
    const onMove = (e: PointerEvent) => {
      if (!list.current) return;
      const rows = [...list.current.querySelectorAll<HTMLElement>(':scope > li')];
      setDrag((d) => {
        if (!d) return d;
        const from = d.order.findIndex((x) => x.id === d.id);
        // The new place is the number of other rows whose middle is above the pointer
        let to = 0;
        rows.forEach((row, i) => {
          if (i === from) return;
          const r = row.getBoundingClientRect();
          if (e.clientY > r.top + r.height / 2) to++;
        });
        return to === from ? d : { id: d.id, order: move(d.order, from, to) };
      });
    };
    const onUp = () =>
      setDrag((d) => {
        if (d) queueMicrotask(() => onReorder(d.order));
        return null;
      });
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [drag?.id, onReorder]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <ul ref={list} className={`reorder${className ? ` ${className}` : ''}`}>
      {shown.map((item, i) => (
        <li key={item.id} className={drag?.id === item.id ? 'is-dragging' : ''}>
          <button
            type="button"
            className="reorder-grip"
            aria-label={`Move ${label(item)}. Use the arrow keys.`}
            onPointerDown={(e) => {
              e.preventDefault();
              setDrag({ id: item.id, order: items });
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowUp' && i > 0) {
                e.preventDefault();
                onReorder(move(items, i, i - 1));
              } else if (e.key === 'ArrowDown' && i < items.length - 1) {
                e.preventDefault();
                onReorder(move(items, i, i + 1));
              }
            }}
          >
            <GripVertical size={16} aria-hidden />
          </button>
          {children(item)}
        </li>
      ))}
    </ul>
  );
}
