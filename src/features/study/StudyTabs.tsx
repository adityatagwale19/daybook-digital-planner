import { FileActions } from '@/components/FileActions';
import { exportDeck, exportTimetable, importCards } from '@/features/io/pageFiles';
import { useState, type FormEvent } from 'react';
import { Check, Plus, RotateCcw, Trash2, X } from 'lucide-react';
import { Card } from '@/components/Card';
import { Sheet } from '@/components/Sheet';
import { burstFrom } from '@/features/celebrate/confetti';
import { today } from '@/lib/date';
import {
  cgpa,
  colorOf,
  dueCards,
  GRADES,
  gpa,
  parseCards,
  useStudy,
  type ClassSlot,
  type Deck,
} from './studyStore';
import './Study.css';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const mondayIndex = (d: string) => (new Date(`${d}T00:00`).getDay() + 6) % 7;
const daysLeft = (d: string) =>
  Math.round(
    (new Date(`${d}T00:00`).getTime() - new Date(`${today()}T00:00`).getTime()) / 86_400_000,
  );

function useSubjects() {
  const classes = useStudy((s) => s.classes);
  const assignments = useStudy((s) => s.assignments);
  return [
    ...new Set(
      [...classes.map((c) => c.subject), ...assignments.map((a) => a.subject)].filter(Boolean),
    ),
  ];
}

/** Today at a glance: classes, assignments due and cards to revise. */
export function StudyToday() {
  const classes = useStudy((s) => s.classes);
  const assignments = useStudy((s) => s.assignments);
  const decks = useStudy((s) => s.decks);
  const subjects = useSubjects();
  const day = today();
  const todays = classes
    .filter((c) => c.day === mondayIndex(day))
    .sort((a, b) => a.start.localeCompare(b.start));
  const due = assignments
    .filter((a) => a.status !== 'done')
    .sort((a, b) => a.due.localeCompare(b.due))
    .slice(0, 5);
  const cards = decks.reduce((n, d) => n + dueCards(d, day).length, 0);

  return (
    <div className="study-today">
      <Card title="Classes today">
        {todays.length === 0 ? (
          <p className="settings-note">No classes today. Add your week on the Timetable tab.</p>
        ) : (
          <ul className="study-classes">
            {todays.map((c) => (
              <li
                key={c.id}
                style={{ '--sub': colorOf(c.subject, subjects) } as React.CSSProperties}
              >
                <span className="study-time">
                  {c.start}
                  <small>{c.end}</small>
                </span>
                <b>{c.subject}</b>
                {c.room && <small>{c.room}</small>}
              </li>
            ))}
          </ul>
        )}
      </Card>
      <Card title="Due soon">
        {due.length === 0 ? (
          <p className="settings-note">Nothing due. Nice.</p>
        ) : (
          <ul className="study-due">
            {due.map((a) => {
              const left = daysLeft(a.due);
              return (
                <li key={a.id} className={left < 0 ? 'late' : left <= 2 ? 'soon' : ''}>
                  <b>{a.title}</b>
                  <small>
                    {a.subject} ·{' '}
                    {left < 0 ? `${-left} days late` : left === 0 ? 'today' : `in ${left} days`}
                  </small>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
      <Card title="Revision">
        <p className="study-big">
          <b>{cards}</b> card{cards === 1 ? '' : 's'} to revise today
        </p>
      </Card>
    </div>
  );
}

/** The week as a grid of classes. */
export function Timetable() {
  const classes = useStudy((s) => s.classes);
  const { saveClass, removeClass } = useStudy.getState();
  const subjects = useSubjects();
  const [edit, setEdit] = useState<(Omit<ClassSlot, 'id'> & { id?: string }) | null>(null);
  const times = [...new Set(classes.map((c) => c.start))].sort();
  const showDays = classes.some((c) => c.day === 6) ? 7 : classes.some((c) => c.day === 5) ? 6 : 5;

  const blank = (day = 0, start = '09:00') => ({
    subject: '',
    day,
    start,
    end: addHour(start),
    room: '',
  });

  return (
    <>
      <Card>
        <div className="row tt-top">
          <p className="settings-note">
            Tap an empty slot or “Add class”. Classes repeat every week.
          </p>
          <div className="row">
            {classes.length > 0 && (
              <FileActions
                label="Export"
                exports={[
                  {
                    label: 'Weekly timetable for your phone calendar (.ics)',
                    run: exportTimetable,
                  },
                ]}
              />
            )}
            <button type="button" className="btn" onClick={() => setEdit(blank())}>
              <Plus size={16} /> Add class
            </button>
          </div>
        </div>
        {times.length === 0 ? (
          <p className="settings-note">Your timetable is empty.</p>
        ) : (
          <div className="tt" style={{ '--cols': showDays } as React.CSSProperties}>
            <span />
            {DAYS.slice(0, showDays).map((d, i) => (
              <b key={d} className={i === mondayIndex(today()) ? 'tt-today' : ''}>
                {d}
              </b>
            ))}
            {times.map((t) => (
              <div key={t} className="tt-row">
                <span className="tt-time">{t}</span>
                {DAYS.slice(0, showDays).map((_, di) => {
                  const c = classes.find((x) => x.day === di && x.start === t);
                  return c ? (
                    <button
                      key={di}
                      type="button"
                      className="tt-cell filled"
                      style={{ '--sub': colorOf(c.subject, subjects) } as React.CSSProperties}
                      onClick={() => setEdit(c)}
                    >
                      <b>{c.subject}</b>
                      <small>{c.room || `till ${c.end}`}</small>
                    </button>
                  ) : (
                    <button
                      key={di}
                      type="button"
                      className="tt-cell"
                      aria-label={`Add class ${DAYS[di]} ${t}`}
                      onClick={() => setEdit(blank(di, t))}
                    >
                      +
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        )}
      </Card>

      <Sheet
        open={!!edit}
        title={edit?.id ? 'Edit class' : 'New class'}
        onClose={() => setEdit(null)}
      >
        {edit && (
          <form
            className="study-form"
            onSubmit={(e) => {
              e.preventDefault();
              if (!edit.subject.trim()) return;
              saveClass({ ...edit, subject: edit.subject.trim() });
              setEdit(null);
            }}
          >
            <label className="field">
              Subject
              <input
                list="study-subjects"
                value={edit.subject}
                onChange={(e) => setEdit({ ...edit, subject: e.target.value })}
                autoFocus
              />
              <datalist id="study-subjects">
                {subjects.map((s) => (
                  <option key={s} value={s} />
                ))}
              </datalist>
            </label>
            <div className="study-days" role="group" aria-label="Day">
              {DAYS.map((d, i) => (
                <button
                  key={d}
                  type="button"
                  className="chip"
                  aria-pressed={edit.day === i}
                  onClick={() => setEdit({ ...edit, day: i })}
                >
                  {d}
                </button>
              ))}
            </div>
            <div className="row">
              <label className="field">
                Starts
                <input
                  type="time"
                  value={edit.start}
                  onChange={(e) => setEdit({ ...edit, start: e.target.value })}
                />
              </label>
              <label className="field">
                Ends
                <input
                  type="time"
                  value={edit.end}
                  onChange={(e) => setEdit({ ...edit, end: e.target.value })}
                />
              </label>
            </div>
            <label className="field">
              Room or teacher
              <input
                value={edit.room}
                onChange={(e) => setEdit({ ...edit, room: e.target.value })}
                placeholder="Lab 2, Prof. Kulkarni"
              />
            </label>
            <div className="row">
              <button type="submit" className="btn">
                Save
              </button>
              {edit.id && (
                <button
                  type="button"
                  className="btn ghost"
                  onClick={() => {
                    removeClass(edit.id!);
                    setEdit(null);
                  }}
                >
                  <Trash2 size={15} /> Delete
                </button>
              )}
            </div>
          </form>
        )}
      </Sheet>
    </>
  );
}

const addHour = (t: string) =>
  `${String((Number(t.slice(0, 2)) + 1) % 24).padStart(2, '0')}${t.slice(2)}`;

/** Homework and projects with a due date. */
export function Assignments() {
  const list = useStudy((s) => s.assignments);
  const { saveAssignment, removeAssignment } = useStudy.getState();
  const subjects = useSubjects();
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [due, setDue] = useState(today());
  const sorted = [...list].sort(
    (a, b) =>
      Number(a.status === 'done') - Number(b.status === 'done') || a.due.localeCompare(b.due),
  );

  const add = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    saveAssignment({ title: title.trim(), subject: subject.trim(), due, status: 'todo' });
    setTitle('');
  };

  return (
    <Card title="Assignments">
      <form className="study-add" onSubmit={add}>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Lab record, essay, project…"
          aria-label="Assignment"
        />
        <input
          list="study-subjects-a"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Subject"
          aria-label="Subject"
        />
        <datalist id="study-subjects-a">
          {subjects.map((s) => (
            <option key={s} value={s} />
          ))}
        </datalist>
        <input type="date" value={due} onChange={(e) => setDue(e.target.value)} aria-label="Due" />
        <button type="submit" className="btn">
          Add
        </button>
      </form>
      <ul className="study-assign">
        {sorted.map((a) => {
          const left = daysLeft(a.due);
          return (
            <li
              key={a.id}
              className={`${a.status}${a.status !== 'done' && left < 0 ? ' late' : ''}`}
            >
              <button
                type="button"
                className="study-status"
                title="Change status"
                onClick={(e) => {
                  const next =
                    a.status === 'todo' ? 'doing' : a.status === 'doing' ? 'done' : 'todo';
                  saveAssignment({ ...a, status: next });
                  if (next === 'done') burstFrom(e.currentTarget, { count: 20 });
                }}
              >
                {a.status === 'todo' ? 'To do' : a.status === 'doing' ? 'Doing' : 'Done'}
              </button>
              <div>
                <b>{a.title}</b>
                <small>
                  {a.subject && `${a.subject} · `}
                  {a.status === 'done'
                    ? 'done'
                    : left < 0
                      ? `${-left} days late`
                      : left === 0
                        ? 'due today'
                        : `due in ${left} days`}
                </small>
              </div>
              <button
                type="button"
                className="icon-btn"
                aria-label={`Delete ${a.title}`}
                onClick={() => removeAssignment(a.id)}
              >
                <X size={15} />
              </button>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

/** Flashcard decks with spaced revision. */
export function Flashcards() {
  const decks = useStudy((s) => s.decks);
  const { addDeck, removeDeck } = useStudy.getState();
  const [name, setName] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  const [studying, setStudying] = useState<string | null>(null);
  const day = today();
  const deck = decks.find((d) => d.id === open);
  const study = decks.find((d) => d.id === studying);

  if (study) return <Review deck={study} onDone={() => setStudying(null)} />;

  return (
    <>
      <Card title="Flashcards">
        <p className="settings-note">
          Cards you get right come back later (1, 2, 4, 8, then 16 days). Cards you miss come back
          today.
        </p>
        <form
          className="study-add"
          onSubmit={(e) => {
            e.preventDefault();
            if (name.trim()) setOpen(addDeck(name.trim()));
            setName('');
          }}
        >
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="New deck: Biology ch. 3"
            aria-label="Deck name"
          />
          <button type="submit" className="btn">
            Add deck
          </button>
        </form>
        <ul className="study-decks">
          {decks.map((d) => {
            const due = dueCards(d, day).length;
            return (
              <li key={d.id}>
                <button type="button" className="link-btn" onClick={() => setOpen(d.id)}>
                  <b>{d.name}</b>
                </button>
                <small>
                  {d.cards.length} cards · {due} to revise
                </small>
                <button
                  type="button"
                  className="btn"
                  disabled={!due}
                  onClick={() => setStudying(d.id)}
                >
                  Revise
                </button>
              </li>
            );
          })}
        </ul>
      </Card>
      <Sheet open={!!deck} title={deck?.name ?? ''} onClose={() => setOpen(null)}>
        {deck && <DeckEditor deck={deck} onDelete={() => (removeDeck(deck.id), setOpen(null))} />}
      </Sheet>
    </>
  );
}

function DeckEditor({ deck, onDelete }: { deck: Deck; onDelete: () => void }) {
  const { addCards, removeCard } = useStudy.getState();
  const [text, setText] = useState('');
  const parsed = parseCards(text);
  return (
    <div className="study-form">
      <label className="field">
        Add cards, one per line: question | answer
        <textarea
          rows={5}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={'Powerhouse of the cell | Mitochondria\nSpeed of light | 3 × 10⁸ m/s'}
        />
      </label>
      <button
        type="button"
        className="btn"
        disabled={!parsed.length}
        onClick={() => {
          addCards(deck.id, parsed, today());
          setText('');
        }}
      >
        Add {parsed.length || ''} card{parsed.length === 1 ? '' : 's'}
      </button>
      <ul className="study-cards">
        {deck.cards.map((c) => (
          <li key={c.id}>
            <span>
              <b>{c.q}</b>
              <small>{c.a}</small>
            </span>
            <small className="chip">Box {c.box}</small>
            <button
              type="button"
              className="icon-btn"
              aria-label="Delete card"
              onClick={() => removeCard(deck.id, c.id)}
            >
              <X size={14} />
            </button>
          </li>
        ))}
      </ul>
      <FileActions
        exports={deck.cards.length ? [{ label: 'Cards (.csv)', run: () => exportDeck(deck) }] : []}
        imports={[
          {
            label: 'Cards from .csv or .txt (question, answer)',
            accept: '.csv,.txt,.tsv',
            read: (text) => importCards(deck.id, text),
          },
        ]}
      />
      <button type="button" className="btn ghost" onClick={onDelete}>
        <Trash2 size={15} /> Delete deck
      </button>
    </div>
  );
}

function Review({ deck, onDone }: { deck: Deck; onDone: () => void }) {
  const answer = useStudy((s) => s.answer);
  const [queue] = useState(() => dueCards(deck, today()).map((c) => c.id));
  const [i, setI] = useState(0);
  const [shown, setShown] = useState(false);
  const [right, setRight] = useState(0);
  const card = deck.cards.find((c) => c.id === queue[i]);

  if (!card)
    return (
      <Card>
        <p className="study-big">
          <b>
            {right} of {queue.length}
          </b>{' '}
          right. Done for today.
        </p>
        <button type="button" className="btn" onClick={onDone}>
          Back to decks
        </button>
      </Card>
    );

  const next = (ok: boolean) => {
    answer(deck.id, card.id, ok, today());
    if (ok) setRight((r) => r + 1);
    setShown(false);
    setI(i + 1);
  };

  return (
    <Card>
      <div className="row tt-top">
        <small className="settings-note">
          {deck.name} · {i + 1} of {queue.length}
        </small>
        <button type="button" className="icon-btn" aria-label="Stop" onClick={onDone}>
          <X size={18} />
        </button>
      </div>
      <button
        type="button"
        className={`flash${shown ? ' shown' : ''}`}
        onClick={() => setShown(true)}
      >
        <b>{card.q}</b>
        {shown ? <span>{card.a}</span> : <small>Tap to see the answer</small>}
      </button>
      {shown && (
        <div className="row flash-actions">
          <button type="button" className="btn ghost" onClick={() => next(false)}>
            <RotateCcw size={15} /> Missed it
          </button>
          <button type="button" className="btn" onClick={() => next(true)}>
            <Check size={15} /> Got it
          </button>
        </div>
      )}
    </Card>
  );
}

/** Semesters, credits and grades, with SGPA and CGPA. */
export function Grades() {
  const sems = useStudy((s) => s.sems);
  const scale = useStudy((s) => s.scale);
  const { saveSem, removeSem, setScale } = useStudy.getState();
  const total = cgpa(sems, scale);
  const grades = GRADES[scale];

  return (
    <>
      <Card title="Grades">
        <div className="row tt-top">
          <p className="study-big">
            CGPA <b>{total === null ? '–' : total.toFixed(2)}</b>
          </p>
          <div className="segmented" role="group" aria-label="Grade scale">
            <button type="button" aria-pressed={scale === 10} onClick={() => setScale(10)}>
              10-point
            </button>
            <button type="button" aria-pressed={scale === 4} onClick={() => setScale(4)}>
              4-point
            </button>
          </div>
        </div>
        <button
          type="button"
          className="btn ghost"
          onClick={() => saveSem({ name: `Semester ${sems.length + 1}`, subjects: [] })}
        >
          <Plus size={15} /> Add semester
        </button>
      </Card>
      {sems.map((sem) => {
        const sg = gpa(sem.subjects, scale);
        const setSubjects = (subjects: typeof sem.subjects) => saveSem({ ...sem, subjects });
        return (
          <Card key={sem.id}>
            <div className="row tt-top">
              <input
                className="sem-name"
                value={sem.name}
                aria-label="Semester name"
                onChange={(e) => saveSem({ ...sem, name: e.target.value })}
              />
              <span className="chip">SGPA {sg === null ? '–' : sg.toFixed(2)}</span>
              <button
                type="button"
                className="icon-btn"
                aria-label={`Delete ${sem.name}`}
                onClick={() => removeSem(sem.id)}
              >
                <Trash2 size={15} />
              </button>
            </div>
            <ul className="sem-subjects">
              {sem.subjects.map((s) => (
                <li key={s.id}>
                  <input
                    value={s.name}
                    placeholder="Subject"
                    aria-label="Subject"
                    onChange={(e) =>
                      setSubjects(
                        sem.subjects.map((x) =>
                          x.id === s.id ? { ...x, name: e.target.value } : x,
                        ),
                      )
                    }
                  />
                  <input
                    type="number"
                    min={0}
                    max={10}
                    value={s.credits}
                    aria-label="Credits"
                    onChange={(e) =>
                      setSubjects(
                        sem.subjects.map((x) =>
                          x.id === s.id ? { ...x, credits: Number(e.target.value) } : x,
                        ),
                      )
                    }
                  />
                  <select
                    value={s.grade}
                    aria-label="Grade"
                    onChange={(e) =>
                      setSubjects(
                        sem.subjects.map((x) =>
                          x.id === s.id ? { ...x, grade: e.target.value } : x,
                        ),
                      )
                    }
                  >
                    <option value="">–</option>
                    {grades.map(([g]) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label="Remove subject"
                    onClick={() => setSubjects(sem.subjects.filter((x) => x.id !== s.id))}
                  >
                    <X size={14} />
                  </button>
                </li>
              ))}
            </ul>
            <button
              type="button"
              className="link-btn"
              onClick={() =>
                setSubjects([
                  ...sem.subjects,
                  { id: crypto.randomUUID(), name: '', credits: 3, grade: '' },
                ])
              }
            >
              + Add subject
            </button>
          </Card>
        );
      })}
    </>
  );
}
