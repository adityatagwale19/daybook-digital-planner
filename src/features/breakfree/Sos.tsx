import { useEffect, useState } from 'react';
import { Phone, X } from 'lucide-react';
import { HELPLINES, KINDS } from './content';
import { useBreakFree, type Quit } from './breakFreeStore';

const PHASES = ['Breathe in', 'Hold', 'Breathe out', 'Hold'];
const TRIGGERS = [
  'Bored',
  'Stressed',
  'Lonely',
  'Tired',
  'Angry',
  'With friends',
  'Late night',
  'After a meal',
  'Phone in hand',
  'Celebrating',
];
const URGE_SECONDS = 600;

/**
 * Full-screen help for an urge: box breathing, a 10-minute timer (urges usually
 * peak and fade, the idea behind "urge surfing"), the user's own reasons and plans.
 */
export function Sos({ quit, onClose }: { quit: Quit; onClose: () => void }) {
  const { logUrge, slip } = useBreakFree.getState();
  const [seconds, setSeconds] = useState(0);
  const [step, setStep] = useState<'calm' | 'log' | 'slip'>('calm');
  const [level, setLevel] = useState(3);
  const [trigger, setTrigger] = useState('');
  const [note, setNote] = useState('');

  useEffect(() => {
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      clearInterval(id);
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  const phase = Math.floor(seconds / 4) % 4;
  const left = Math.max(0, URGE_SECONDS - seconds);
  const reason = quit.why[Math.floor(seconds / 15) % Math.max(1, quit.why.length)];
  const plan = quit.ifThen[Math.floor(seconds / 20) % Math.max(1, quit.ifThen.length)];

  const finish = (passed: boolean) => {
    if (passed) {
      logUrge(quit.id, { level, trigger, passed: true });
      onClose();
    } else {
      logUrge(quit.id, { level, trigger, passed: false });
      slip(quit.id, trigger, note.trim());
      setStep('slip');
    }
  };

  return (
    <div className="sos" role="dialog" aria-modal="true" aria-label="Urge help">
      <button type="button" className="slideshow-close" aria-label="Close" onClick={onClose}>
        <X size={24} aria-hidden />
      </button>

      {step === 'calm' && (
        <>
          <p className="sos-kicker">This feeling will pass. Stay with it for 10 minutes.</p>
          <div className={`sos-breath phase-${phase}`} aria-live="polite">
            <span>{PHASES[phase]}</span>
          </div>
          <p className="sos-timer">
            {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}
          </p>
          {reason && <p className="sos-reason">“{reason}”</p>}
          {plan && (
            <p className="sos-plan">
              If {plan.if}, then <b>{plan.then}</b>.
            </p>
          )}
          <p className="sos-ideas">
            Drink a glass of water · walk outside · take a shower · call someone · 20 push-ups
          </p>
          <p className="sos-ideas">
            Play the tape forward: how will you feel an hour after {KINDS[quit.kind].verb}?
          </p>
          <div className="row sos-actions">
            {quit.support.phone && (
              <a className="btn ghost" href={`tel:${quit.support.phone}`}>
                <Phone size={16} aria-hidden /> Call {quit.support.name || 'my person'}
              </a>
            )}
            <a className="btn ghost" href={`tel:${HELPLINES[0].number}`}>
              <Phone size={16} aria-hidden /> {HELPLINES[0].name} {HELPLINES[0].number}
            </a>
          </div>
          <div className="row sos-actions">
            <button type="button" className="btn" onClick={() => setStep('log')}>
              The urge has passed
            </button>
            <button type="button" className="btn danger" onClick={() => setStep('log')}>
              I gave in
            </button>
          </div>
        </>
      )}

      {step === 'log' && (
        <div className="sos-log">
          <h2>What set it off?</h2>
          <div className="tag-filter" role="radiogroup" aria-label="Trigger">
            {TRIGGERS.map((t) => (
              <button
                key={t}
                type="button"
                role="radio"
                aria-checked={trigger === t}
                aria-pressed={trigger === t}
                className="chip"
                onClick={() => setTrigger(t)}
              >
                {t}
              </button>
            ))}
          </div>
          <label className="field">
            How strong was it? {level}/5
            <input
              type="range"
              min={1}
              max={5}
              value={level}
              onChange={(e) => setLevel(Number(e.target.value))}
            />
          </label>
          <label className="field">
            Note (optional)
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="What helped, or what you’ll try next time"
            />
          </label>
          <div className="row">
            <button type="button" className="btn" onClick={() => finish(true)}>
              I rode it out
            </button>
            <button type="button" className="btn danger" onClick={() => finish(false)}>
              I slipped
            </button>
          </div>
        </div>
      )}

      {step === 'slip' && (
        <div className="sos-log">
          <h2>A slip is not a failure.</h2>
          <p>
            Your best streak and every free day so far are still counted. Most people who quit for
            good slip along the way. What matters is starting again now.
          </p>
          {HELPLINES.map((h) => (
            <a key={h.number} className="helpline" href={`tel:${h.number}`}>
              <b>
                {h.name} · {h.number}
              </b>
              <small>{h.about}</small>
            </a>
          ))}
          <button type="button" className="btn" onClick={onClose}>
            Start again
          </button>
        </div>
      )}
    </div>
  );
}
