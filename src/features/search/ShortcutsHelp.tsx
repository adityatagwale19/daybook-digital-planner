import { Sheet } from '@/components/Sheet';
import { JUMPS } from './useShortcuts';

/** The list of keyboard shortcuts, opened with ?. */
export function ShortcutsHelp({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Sheet open={open} title="Keyboard shortcuts" onClose={onClose}>
      <dl className="shortcuts">
        <dt>
          <kbd>/</kbd>
        </dt>
        <dd>Search everything</dd>
        <dt>
          <kbd>N</kbd>
        </dt>
        <dd>Add something new</dd>
        <dt>
          <kbd>L</kbd>
        </dt>
        <dd>Lock Daycraft (when you have a PIN)</dd>
        <dt>
          <kbd>?</kbd>
        </dt>
        <dd>Show this list</dd>
        {Object.entries(JUMPS).map(([k, { label }]) => (
          <div key={k} style={{ display: 'contents' }}>
            <dt>
              <kbd>G</kbd> <kbd>{k.toUpperCase()}</kbd>
            </dt>
            <dd>Go to {label}</dd>
          </div>
        ))}
      </dl>
    </Sheet>
  );
}
