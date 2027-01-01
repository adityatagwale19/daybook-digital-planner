import { useEffect } from 'react';
import { RotateCcw } from 'lucide-react';
import { useUndo } from './undoStore';
import './UndoBar.css';

/** The Undo bar. Disappears by itself after 6 seconds. */
export function UndoBar() {
  const { message, undo, id, clear } = useUndo();

  useEffect(() => {
    if (!undo) return;
    const t = setTimeout(clear, 6000);
    return () => clearTimeout(t);
  }, [id, undo, clear]);

  if (!undo) return null;
  return (
    <div className="undo-bar" role="status">
      <span>{message}</span>
      <button
        type="button"
        onClick={() => {
          undo();
          clear();
        }}
      >
        <RotateCcw size={15} /> Undo
      </button>
    </div>
  );
}
