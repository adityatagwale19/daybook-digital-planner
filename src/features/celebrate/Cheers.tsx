import { Sticker } from '@/components/Sticker';
import { useCheers } from './cheers';
import './Cheers.css';

/** The pop-up messages. Polite, so screen readers announce them without interrupting. */
export function Cheers() {
  const cheers = useCheers((s) => s.cheers);
  const dismiss = useCheers((s) => s.dismiss);
  return (
    <div className="cheers" role="status" aria-live="polite">
      {cheers.map((c) => (
        <button key={c.id} type="button" className="cheer" onClick={() => dismiss(c.id)}>
          <Sticker name={c.sticker} size={34} />
          <span>{c.text}</span>
        </button>
      ))}
    </div>
  );
}
