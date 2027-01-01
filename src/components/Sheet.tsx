import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import './Sheet.css';

interface Props {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  /** Extra class for the dialog, to change its placement or size. */
  className?: string;
  /** Hide the title bar (the content brings its own). */
  bare?: boolean;
}

/**
 * A modal panel built on the native <dialog> element, which gives focus
 * trapping and Escape-to-close for free. Slides up from the bottom on phones.
 */
export function Sheet({ open, title, onClose, children, className, bare }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={className ? `sheet ${className}` : 'sheet'}
      aria-label={title}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
    >
      {open && (
        <div className="sheet-body">
          {!bare && (
            <header className="sheet-head">
              <h2>{title}</h2>
              <button type="button" className="icon-btn" aria-label="Close" onClick={onClose}>
                <X size={20} aria-hidden />
              </button>
            </header>
          )}
          {children}
        </div>
      )}
    </dialog>
  );
}
