import { useLocation } from 'react-router';
import { useEffect, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  RotateCcw,
  Smartphone,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { Card } from '@/components/Card';
import { PageHeader } from '@/components/PageHeader';
import { burstFrom } from '@/features/celebrate/confetti';
import { today } from '@/lib/date';
import { useStoreReady } from '@/lib/storage/createCollection';
import {
  firstLetters,
  gap,
  MEMORISED,
  memorisedCount,
  readStreak,
  sameWord,
  useManifesto,
} from './manifestoStore';
import { shareManifestoWallpaper } from './wallpaper';
import './Manifesto.css';

type Tab = 'read' | 'memorise' | 'edit';

/** Your manifesto: read it every morning, practise it until it's yours, change it any time. */
export function ManifestoPage() {
  const ready = useStoreReady(useManifesto);
  const start = (useLocation().state as { tab?: Tab } | null)?.tab;
  const [tab, setTab] = useState<Tab>(start ?? 'read');
  const reads = useManifesto((s) => s.reads);
  const lines = useManifesto((s) => s.lines);
  const known = useManifesto((s) => s.known);
  if (!ready) return null;
  const streak = readStreak(reads, today());

  return (
    <>
      <PageHeader
        title="My manifesto"
        subtitle={`${streak ? `${streak}-day reading streak · ` : ''}${memorisedCount(known, lines.length)} of ${lines.length} lines by heart`}
      />
      <div className="segmented mf-tabs" role="tablist" aria-label="Manifesto">
        {(['read', 'memorise', 'edit'] as Tab[]).map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
          >
            {t === 'read' ? 'Read' : t === 'memorise' ? 'Memorise' : 'Edit'}
          </button>
        ))}
      </div>
      {tab === 'read' && <Read />}
      {tab === 'memorise' && <Memorise />}
      {tab === 'edit' && <Edit onDone={() => setTab('read')} />}
    </>
  );
}

/** The manifesto in full, on a deep navy page, with read aloud and one-line-at-a-time reading. */
function Read() {
  const { title, lines, motto, closing, reads, markRead } = useManifesto();
  const [focus, setFocus] = useState<number | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const day = today();
  const readToday = reads.includes(day);

  useEffect(() => () => speechSynthesis?.cancel(), []);

  const speak = () => {
    if (!('speechSynthesis' in window)) return;
    if (speaking) {
      speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    speechSynthesis.cancel();
    const parts = [title, ...lines, motto, closing].filter(Boolean);
    parts.forEach((p, i) => {
      const u = new SpeechSynthesisUtterance(p);
      u.rate = 0.92;
      if (i === parts.length - 1) u.onend = () => setSpeaking(false);
      speechSynthesis.speak(u);
    });
    setSpeaking(true);
  };

  if (focus !== null)
    return (
      <div className="mf-focus cinema" role="region" aria-label="One line at a time">
        <button
          type="button"
          className="mf-focus-close"
          aria-label="Close"
          onClick={() => setFocus(null)}
        >
          <X size={20} />
        </button>
        <small>
          {focus + 1} of {lines.length}
        </small>
        <p className="mf-focus-line">{lines[focus]}</p>
        <div className="mf-focus-nav">
          <button
            type="button"
            className="btn ghost"
            disabled={focus === 0}
            onClick={() => setFocus(focus - 1)}
          >
            <ChevronLeft size={18} /> Back
          </button>
          {focus < lines.length - 1 ? (
            <button type="button" className="btn" onClick={() => setFocus(focus + 1)}>
              Next <ChevronRight size={18} />
            </button>
          ) : (
            <button
              type="button"
              className="btn"
              onClick={(e) => {
                markRead(day);
                burstFrom(e.currentTarget, { count: 60, spread: 1.6 });
                setFocus(null);
              }}
            >
              <Check size={18} /> I read it today
            </button>
          )}
        </div>
        <div className="mf-focus-dots" aria-hidden>
          {lines.map((_, i) => (
            <i key={i} className={i <= focus ? 'on' : ''} />
          ))}
        </div>
      </div>
    );

  return (
    <>
      <article className="mf-page cinema">
        <small className="mf-kicker">My personal manifesto</small>
        <h2>{title}</h2>
        <ol className="mf-lines">
          {lines.map((l, i) => (
            <li key={i}>{l}</li>
          ))}
        </ol>
        {(motto || closing) && (
          <footer>
            {motto && <b>{motto}</b>}
            {closing && <span>{closing}</span>}
          </footer>
        )}
      </article>
      <div className="mf-actions">
        {readToday ? (
          <p className="mf-done">
            <Check size={18} /> Read today
          </p>
        ) : (
          <button
            type="button"
            className="btn"
            onClick={(e) => {
              markRead(day);
              burstFrom(e.currentTarget, { count: 50, spread: 1.4 });
            }}
          >
            <Check size={16} /> I read it today
          </button>
        )}
        <button type="button" className="btn ghost" onClick={() => setFocus(0)}>
          <Eye size={16} /> One line at a time
        </button>
        <button type="button" className="btn ghost" onClick={speak}>
          {speaking ? <VolumeX size={16} /> : <Volume2 size={16} />}{' '}
          {speaking ? 'Stop' : 'Read aloud'}
        </button>
        <button
          type="button"
          className="btn ghost"
          onClick={() => void shareManifestoWallpaper({ title, lines, motto, closing })}
        >
          <Smartphone size={16} /> Phone wallpaper
        </button>
      </div>
      <ReadCalendar />
    </>
  );
}

/** The last 5 weeks of reading, one square a day. */
function ReadCalendar() {
  const reads = useManifesto((s) => s.reads);
  const day = today();
  const days = Array.from({ length: 35 }, (_, i) => {
    const d = new Date(`${day}T00:00`);
    d.setDate(d.getDate() - (34 - i));
    const ymd = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    return ymd;
  });
  return (
    <Card title="Mornings you read it">
      <div className="mf-cal" role="img" aria-label={`${reads.length} days read`}>
        {days.map((d) => (
          <i
            key={d}
            className={`${reads.includes(d) ? 'on' : ''}${d === day ? ' today' : ''}`}
            title={d}
          />
        ))}
      </div>
      <p className="settings-note">
        {readStreak(reads, day)} days in a row · {reads.length} days in all. Add a morning reminder
        on the Reminders page.
      </p>
    </Card>
  );
}

type Mode = 'letters' | 'gap' | 'recall';

/** Practice rounds: first letters, fill the gap, or recall a line from its number. */
function Memorise() {
  const { lines, known, practise } = useManifesto();
  const [mode, setMode] = useState<Mode>('letters');
  // Start with the lines you know least
  const [order] = useState(() =>
    lines.map((_, i) => i).sort((a, b) => (known[a] ?? 0) - (known[b] ?? 0) || a - b),
  );
  const [at, setAt] = useState(0);
  const [shown, setShown] = useState(false);
  const [typed, setTyped] = useState('');
  const [score, setScore] = useState(0);
  const i = order[at];
  const done = at >= order.length;
  const by = memorisedCount(known, lines.length);

  const answer = (right: boolean) => {
    practise(i, right);
    if (right) setScore((s) => s + 1);
    setShown(false);
    setTyped('');
    setAt(at + 1);
  };

  const restart = () => {
    setAt(0);
    setScore(0);
    setShown(false);
    setTyped('');
  };

  return (
    <>
      <Card>
        <div className="segmented" role="group" aria-label="Practice mode">
          <button
            type="button"
            aria-pressed={mode === 'letters'}
            onClick={() => (setMode('letters'), restart())}
          >
            First letters
          </button>
          <button
            type="button"
            aria-pressed={mode === 'gap'}
            onClick={() => (setMode('gap'), restart())}
          >
            Fill the gap
          </button>
          <button
            type="button"
            aria-pressed={mode === 'recall'}
            onClick={() => (setMode('recall'), restart())}
          >
            From memory
          </button>
        </div>
        <p className="settings-note">
          {mode === 'letters'
            ? 'Each word shows only its first letter. Say the line, then check.'
            : mode === 'gap'
              ? 'One word is missing. Type it in.'
              : 'Only the line number and the line before it. Say the whole line, then check.'}{' '}
          A line is yours after {MEMORISED} right in a row.
        </p>
        <div className="mf-known" aria-label={`${by} of ${lines.length} lines by heart`}>
          {lines.map((_, n) => (
            <i
              key={n}
              className={(known[n] ?? 0) >= MEMORISED ? 'on' : (known[n] ?? 0) > 0 ? 'half' : ''}
            />
          ))}
        </div>
      </Card>

      {done ? (
        <Card>
          <p className="mf-score">
            <b>
              {score} of {order.length}
            </b>{' '}
            right this round.{' '}
            {by === lines.length ? 'You know the whole manifesto by heart.' : 'Go again tomorrow.'}
          </p>
          <button type="button" className="btn" onClick={restart}>
            <RotateCcw size={16} /> Practise again
          </button>
        </Card>
      ) : (
        <div className="mf-card cinema">
          <small>
            Line {i + 1} · {at + 1} of {order.length}
          </small>
          {mode === 'recall' && i > 0 && <p className="mf-cue">…{lines[i - 1]}</p>}
          {mode === 'letters' && (
            <p className="mf-prompt mono">{shown ? lines[i] : firstLetters(lines[i])}</p>
          )}
          {mode === 'recall' && (
            <p className="mf-prompt">{shown ? lines[i] : 'Say the line out loud.'}</p>
          )}
          {mode === 'gap' &&
            (() => {
              const g = gap(lines[i]);
              const right = sameWord(typed, g.word);
              return (
                <form
                  className="mf-prompt"
                  onSubmit={(e) => {
                    e.preventDefault();
                    setShown(true);
                  }}
                >
                  {g.before}
                  {shown ? (
                    <mark className={right ? 'ok' : 'miss'}>{g.word}</mark>
                  ) : (
                    <input
                      value={typed}
                      onChange={(e) => setTyped(e.target.value)}
                      aria-label="Missing word"
                      size={Math.max(4, g.word.length)}
                      autoFocus
                    />
                  )}
                  {g.after}
                </form>
              );
            })()}
          {!shown ? (
            <button type="button" className="btn" onClick={() => setShown(true)}>
              Check
            </button>
          ) : mode === 'gap' ? (
            <button
              type="button"
              className="btn"
              onClick={() => answer(sameWord(typed, gap(lines[i]).word))}
            >
              Next
            </button>
          ) : (
            <div className="mf-grade">
              <button type="button" className="btn ghost" onClick={() => answer(false)}>
                Not yet
              </button>
              <button type="button" className="btn" onClick={() => answer(true)}>
                <Check size={16} /> I got it
              </button>
            </div>
          )}
        </div>
      )}
    </>
  );
}

function Edit({ onDone }: { onDone: () => void }) {
  const m = useManifesto();
  const [title, setTitle] = useState(m.title);
  const [text, setText] = useState(m.lines.join('\n'));
  const [motto, setMotto] = useState(m.motto);
  const [closing, setClosing] = useState(m.closing);
  const lines = text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  return (
    <Card title="Edit your manifesto">
      <div className="mf-edit">
        <label className="field">
          Title
          <input value={title} onChange={(e) => setTitle(e.target.value)} />
        </label>
        <label className="field">
          Your promises, one per line
          <textarea rows={14} value={text} onChange={(e) => setText(e.target.value)} />
        </label>
        <label className="field">
          Motto
          <input
            value={motto}
            onChange={(e) => setMotto(e.target.value)}
            placeholder="Learn. Build. Share."
          />
        </label>
        <label className="field">
          Closing line
          <input value={closing} onChange={(e) => setClosing(e.target.value)} />
        </label>
        <p className="settings-note">
          Changing the lines resets your memorising progress. Your reading streak stays.
        </p>
        <div className="row mf-edit-actions">
          <button
            type="button"
            className="btn"
            disabled={!lines.length}
            onClick={() => {
              const changed = lines.join('\n') !== m.lines.join('\n');
              m.update({
                title: title.trim(),
                motto: motto.trim(),
                closing: closing.trim(),
                ...(changed ? { lines } : {}),
              });
              onDone();
            }}
          >
            Save
          </button>
          <button type="button" className="btn ghost" onClick={onDone}>
            Cancel
          </button>
        </div>
      </div>
    </Card>
  );
}
