import { FileActions } from '@/components/FileActions';
import { importBirthdays } from '@/features/io/pageFiles';
import { useState, type FormEvent } from 'react';
import { Cake, Trash2 } from 'lucide-react';
import { Card } from '@/components/Card';
import { addDays, parseYmd, today } from '@/lib/date';
import {
  KINDS,
  nameIn,
  upcoming,
  useBirthdays,
  useCalPrefs,
  type CalLang,
  type SpecialKind,
} from './special';
import './Special.css';

const LANGS: { id: CalLang; label: string }[] = [
  { id: 'en', label: 'English' },
  { id: 'mr', label: 'मराठी' },
  { id: 'both', label: 'Both' },
];

function addBirthday(name: string, date: string, knowYear: boolean) {
  useBirthdays.getState().save({
    name: name.trim(),
    md: date.slice(5),
    year: knowYear ? Number(date.slice(0, 4)) : null,
    created: Date.now(),
  });
}

/** Coming up, which special days to show, the language, and birthdays. */
export function SpecialCard() {
  const { lang, show, setLang, toggle } = useCalPrefs();
  const birthdays = useBirthdays((s) => s.items);
  const { remove } = useBirthdays.getState();
  const [name, setName] = useState('');
  const [date, setDate] = useState('');
  const [knowYear, setKnowYear] = useState(false);
  const soon = upcoming(today(), 30, show, birthdays, addDays).slice(0, 8);

  const add = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !date) return;
    addBirthday(name, date, knowYear);
    setName('');
    setDate('');
  };

  return (
    <>
      <Card title="Coming up">
        {soon.length === 0 && <p className="settings-note">Nothing in the next 30 days.</p>}
        <ul className="special-soon">
          {soon.map(({ day, s }) => (
            <li key={s.id + day} style={{ '--sp': KINDS[s.kind].color } as React.CSSProperties}>
              <span className="special-date">
                {parseYmd(day).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                <small>
                  {day === today()
                    ? 'Today'
                    : parseYmd(day).toLocaleDateString('en-IN', { weekday: 'short' })}
                </small>
              </span>
              <span>{nameIn(s, lang)}</span>
            </li>
          ))}
        </ul>
      </Card>

      <Card title="Festivals, vrats and birthdays">
        <div className="field">
          Language
          <div className="segmented" role="group" aria-label="Calendar language">
            {LANGS.map((l) => (
              <button
                key={l.id}
                type="button"
                aria-pressed={lang === l.id}
                onClick={() => setLang(l.id)}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>
        <div className="field">
          Show
          <div className="special-kinds">
            {(Object.keys(KINDS) as SpecialKind[]).map((k) => (
              <button
                key={k}
                type="button"
                className="chip"
                aria-pressed={show[k]}
                onClick={() => toggle(k)}
                style={{ '--sp': KINDS[k].color } as React.CSSProperties}
              >
                <i className="special-dot" /> {lang === 'mr' ? KINDS[k].mr : KINDS[k].en}
              </button>
            ))}
          </div>
          <p className="settings-note">
            Built in for 2026 and 2027. Vrat dates follow Drik Panchang and can differ by a day in
            your city.
          </p>
        </div>

        <form className="bday-form" onSubmit={add}>
          <Cake size={18} aria-hidden />
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Name"
            aria-label="Whose birthday"
          />
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            aria-label="Birthday"
          />
          <label className="check-field">
            <input
              type="checkbox"
              checked={knowYear}
              onChange={(e) => setKnowYear(e.target.checked)}
            />{' '}
            Show age
          </label>
          <button type="submit" className="btn" disabled={!name.trim() || !date}>
            Add birthday
          </button>
        </form>
        <FileActions
          label="Import birthdays"
          imports={[
            {
              label: 'Birthdays from .csv (Name, Date)',
              accept: '.csv,.txt',
              read: importBirthdays,
            },
          ]}
        />
        {birthdays.length > 0 && (
          <ul className="bday-list">
            {[...birthdays]
              .sort((a, b) => a.md.localeCompare(b.md))
              .map((b) => (
                <li key={b.id}>
                  <b>{b.name}</b>
                  <span>
                    {parseYmd(`2000-${b.md}`).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'long',
                    })}
                    {b.year ? `, ${b.year}` : ''}
                  </span>
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label={`Remove ${b.name}`}
                    onClick={() => remove(b.id)}
                  >
                    <Trash2 size={15} />
                  </button>
                </li>
              ))}
          </ul>
        )}
      </Card>
    </>
  );
}
