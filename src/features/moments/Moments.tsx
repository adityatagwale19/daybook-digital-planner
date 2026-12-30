import { useState, type FormEvent } from 'react';
import { Lock, MailOpen, Trash2 } from 'lucide-react';
import { Card } from '@/components/Card';
import { addDays, today } from '@/lib/date';
import { daysUntil, isOpen, upcoming, useCapsules, useCountdowns } from './momentsStore';
import './Moments.css';

const EMOJIS = ['🎂', '✈️', '🎉', '💍', '🎓', '🏖️', '🏃', '🪔', '💼', '❤️'];

/** Days until the things you're looking forward to. */
export function Countdowns() {
  const { items, save, remove } = useCountdowns();
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [emoji, setEmoji] = useState(EMOJIS[0]);
  const day = today();
  const list = upcoming(items, day);
  const past = items.filter((c) => c.date < day);

  const add = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !date) return;
    save({ id: '', title: title.trim(), date, emoji });
    setTitle('');
    setDate('');
  };

  return (
    <Card title="Countdowns">
      <div className="countdowns">
        {list.map((c) => {
          const n = daysUntil(c, day);
          return (
            <div key={c.id} className="countdown">
              <span className="cd-emoji" aria-hidden>
                {c.emoji}
              </span>
              <b className="cd-days">{n === 0 ? 'Today!' : n}</b>
              {n > 0 && <small>{n === 1 ? 'day to go' : 'days to go'}</small>}
              <span className="cd-title">{c.title}</span>
              <small>{c.date}</small>
              <button
                type="button"
                className="icon-btn cd-remove"
                aria-label={`Remove ${c.title}`}
                onClick={() => remove(c.id)}
              >
                <Trash2 size={14} />
              </button>
            </div>
          );
        })}
      </div>
      {list.length === 0 && (
        <p className="settings-note">
          Add something to look forward to: a trip, a birthday, a launch.
        </p>
      )}
      <form className="cd-form" onSubmit={add}>
        <div className="cd-emojis" role="group" aria-label="Icon">
          {EMOJIS.map((e) => (
            <button key={e} type="button" aria-pressed={emoji === e} onClick={() => setEmoji(e)}>
              {e}
            </button>
          ))}
        </div>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Goa trip"
          aria-label="What are you counting down to"
          maxLength={60}
        />
        <input
          type="date"
          value={date}
          min={day}
          onChange={(e) => setDate(e.target.value)}
          aria-label="Date"
        />
        <button type="submit" className="btn" disabled={!title.trim() || !date}>
          Add
        </button>
      </form>
      {past.length > 0 && (
        <button
          type="button"
          className="link-btn"
          onClick={() => past.forEach((c) => remove(c.id))}
        >
          Clear {past.length} past
        </button>
      )}
    </Card>
  );
}

/** Letters to your future self that stay sealed until their day. */
export function TimeCapsule() {
  const { items, save, remove } = useCapsules();
  const day = today();
  const [letter, setLetter] = useState('');
  const [opens, setOpens] = useState(addDays(day, 365));
  const [reading, setReading] = useState<string | null>(null);

  const seal = (e: FormEvent) => {
    e.preventDefault();
    if (!letter.trim() || opens <= day) return;
    save({ id: '', letter: letter.trim(), opens, written: day });
    setLetter('');
  };

  return (
    <>
      <Card title="Write to future you">
        <p className="settings-note">
          Your letter stays sealed until the day you choose. You won’t be able to read it before
          then.
        </p>
        <form onSubmit={seal}>
          <textarea
            rows={6}
            value={letter}
            onChange={(e) => setLetter(e.target.value)}
            placeholder="Dear me, by the time you read this…"
            aria-label="Letter"
            maxLength={5000}
          />
          <label className="field">
            <span>Open on</span>
            <input
              type="date"
              value={opens}
              min={addDays(day, 1)}
              onChange={(e) => setOpens(e.target.value)}
            />
          </label>
          <button type="submit" className="btn" disabled={!letter.trim() || opens <= day}>
            <Lock size={16} aria-hidden /> Seal the letter
          </button>
        </form>
      </Card>
      {items.length > 0 && (
        <Card title="Your capsules">
          <div className="capsules">
            {[...items]
              .sort((a, b) => a.opens.localeCompare(b.opens))
              .map((c) => {
                const open = isOpen(c, day);
                return (
                  <div key={c.id} className={`capsule ${open ? 'is-open' : ''}`}>
                    <span className="capsule-icon" aria-hidden>
                      {open ? '💌' : '✉️'}
                    </span>
                    <div>
                      <b>{open ? 'Ready to open' : `Sealed until ${c.opens}`}</b>
                      <small>Written {c.written}</small>
                      {open && reading === c.id && <p className="capsule-letter">{c.letter}</p>}
                    </div>
                    {open ? (
                      <button
                        type="button"
                        className="link-btn"
                        onClick={() => setReading(reading === c.id ? null : c.id)}
                      >
                        <MailOpen size={15} aria-hidden /> {reading === c.id ? 'Close' : 'Open'}
                      </button>
                    ) : (
                      <Lock size={16} aria-label="Sealed" />
                    )}
                    {open && (
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label="Delete letter"
                        onClick={() => remove(c.id)}
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                );
              })}
          </div>
        </Card>
      )}
    </>
  );
}
