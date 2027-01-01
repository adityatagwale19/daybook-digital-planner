import { useRef, useState } from 'react';
import { ArrowDownToLine, ArrowUpFromLine, FileDown } from 'lucide-react';
import { pickTextFile } from '@/lib/files/files';
import './FileActions.css';

export interface ExportAction {
  label: string;
  run: () => void | Promise<void>;
}

export interface ImportAction {
  label: string;
  /** File types to offer, like ".csv,.txt". */
  accept: string;
  /** Reads the file and returns a short message for the person, like "Added 12 cards". */
  read: (text: string, name: string) => string;
}

/** One small "Import / export" menu for a page. */
export function FileActions({
  exports = [],
  imports = [],
  label = 'Import / export',
}: {
  exports?: ExportAction[];
  imports?: ImportAction[];
  label?: string;
}) {
  const [message, setMessage] = useState('');
  const box = useRef<HTMLDetailsElement>(null);
  const close = () => box.current?.removeAttribute('open');

  return (
    <div className="file-actions">
      <details ref={box}>
        <summary className="btn ghost">
          <FileDown size={16} aria-hidden /> {label}
        </summary>
        <div className="file-menu" role="menu">
          {imports.map((a) => (
            <button
              key={a.label}
              type="button"
              role="menuitem"
              onClick={async () => {
                close();
                const f = await pickTextFile(a.accept);
                if (!f) return;
                if (!f.text.trim())
                  return setMessage('That file is empty or too big (5 MB at most).');
                try {
                  setMessage(a.read(f.text, f.name));
                } catch {
                  setMessage('Couldn’t read that file. Check it’s the right kind.');
                }
              }}
            >
              <ArrowUpFromLine size={15} aria-hidden /> {a.label}
            </button>
          ))}
          {exports.map((a) => (
            <button
              key={a.label}
              type="button"
              role="menuitem"
              onClick={() => {
                close();
                void a.run();
              }}
            >
              <ArrowDownToLine size={15} aria-hidden /> {a.label}
            </button>
          ))}
        </div>
      </details>
      {message && (
        <p className="file-msg" role="status">
          {message}
        </p>
      )}
    </div>
  );
}
