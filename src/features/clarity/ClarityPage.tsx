import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { ArrowLeft, ArrowRight, Check, Trash2 } from 'lucide-react';
import { Card } from '@/components/Card';
import { PageHeader } from '@/components/PageHeader';
import { burstFrom } from '@/features/celebrate/confetti';
import { useTasksStore } from '@/features/tasks/tasksStore';
import { today } from '@/lib/date';
import { lines, PATHS, useClarity, type ClaritySession, type Path } from './clarity';
import './ClarityPage.css';

/** Guided questions that turn confusion into one next step. */
export function ClarityPage() {
  const [path, setPath] = useState<Path | null>(null);
  const [open, setOpen] = useState<ClaritySession | null>(null);
  const history = useClarity((s) => s.items);

  return (
    <>
      <PageHeader title="Get clarity" subtitle="A few honest questions, then one next step" />
      {path ? (
        <Flow key={path.id} path={path} onClose={() => setPath(null)} />
      ) : open ? (
        <Review s={open} onClose={() => setOpen(null)} />
      ) : (
        <>
          <p className="clarity-lead hand">What’s going on?</p>
          <div className="clarity-paths">
            {PATHS.map((p) => (
              <button key={p.id} type="button" className="clarity-path" onClick={() => setPath(p)}>
                <b>{p.label}</b>
                <span>{p.feeling}</span>
              </button>
            ))}
          </div>
          {history.length > 0 && (
            <Card title="Past sessions">
              <ul className="clarity-history">
                {[...history].reverse().map((s) => (
                  <li key={s.id}>
                    <button type="button" className="link-btn" onClick={() => setOpen(s)}>
                      {PATHS.find((p) => p.id === s.path)?.label ?? 'Session'}:{' '}
                      <b>{s.next || 'no next step'}</b>
                    </button>
                    <small>{new Date(s.created).toLocaleDateString()}</small>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </>
      )}
    </>
  );
}

function Flow({ path, onClose }: { path: Path; onClose: () => void }) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<string[]>(() => path.questions.map(() => ''));
  const [next, setNext] = useState('');
  const [saved, setSaved] = useState(false);
  const addTask = useTasksStore((s) => s.addTask);
  const save = useClarity((s) => s.save);
  const navigate = useNavigate();
  const total = path.questions.length;
  const atEnd = step === total;
  const q = path.questions[step];
  const set = (v: string) => setAnswers((a) => a.map((x, i) => (i === step ? v : x)));

  const keep = () => {
    if (saved) return;
    save({
      path: path.id,
      answers: path.questions
        .map((qq, i) => ({ q: qq.q, a: answers[i] }))
        .filter((x) => x.a.trim()),
      next: next.trim(),
      created: Date.now(),
    });
    setSaved(true);
  };

  return (
    <Card>
      <div className="clarity-top">
        <button type="button" className="btn ghost" onClick={onClose}>
          <ArrowLeft size={16} /> {path.label}
        </button>
        <span className="settings-note">
          {atEnd ? 'Your next step' : `${step + 1} of ${total}`}
        </span>
      </div>
      <div className="goal-bar" aria-hidden>
        <i style={{ width: `${(step / total) * 100}%` }} />
      </div>

      {!atEnd && (
        <div className="clarity-q">
          <h2>{q.q}</h2>
          {q.hint && <p className="settings-note">{q.hint}</p>}
          {q.kind === 'pick' ? (
            lines(answers[q.from]).length ? (
              <div className="clarity-picks" role="radiogroup" aria-label={q.q}>
                {lines(answers[q.from]).map((o) => (
                  <button
                    key={o}
                    type="button"
                    role="radio"
                    aria-checked={answers[step] === o}
                    className="chip"
                    onClick={() => set(o)}
                  >
                    {o}
                  </button>
                ))}
              </div>
            ) : (
              <input value={answers[step]} onChange={(e) => set(e.target.value)} autoFocus />
            )
          ) : (
            <textarea
              rows={q.kind === 'list' ? 6 : 3}
              value={answers[step]}
              onChange={(e) => set(e.target.value)}
              autoFocus
            />
          )}
        </div>
      )}

      {atEnd && (
        <div className="clarity-q">
          <ul className="clarity-recap">
            {path.questions.map((qq, i) =>
              answers[i].trim() ? (
                <li key={qq.q}>
                  <small>{qq.q}</small>
                  <span>{answers[i]}</span>
                </li>
              ) : null,
            )}
          </ul>
          <h2>So, what’s the one next step?</h2>
          <p className="settings-note">Small enough to do today. Start with a verb.</p>
          <input
            value={next}
            onChange={(e) => setNext(e.target.value)}
            placeholder="Call the HR person and ask about the notice period"
            autoFocus
          />
          <div className="row clarity-end">
            <button
              type="button"
              className="btn"
              disabled={!next.trim()}
              onClick={(e) => {
                addTask({ title: next.trim(), due: today() });
                keep();
                burstFrom(e.currentTarget, { count: 30 });
              }}
            >
              <Check size={16} /> Add to today
            </button>
            <button
              type="button"
              className="btn ghost"
              disabled={!next.trim()}
              onClick={() => {
                keep();
                navigate('/focus');
              }}
            >
              Start for 5 minutes
            </button>
            <button type="button" className="btn ghost" onClick={() => (keep(), onClose())}>
              Save and close
            </button>
          </div>
          {saved && (
            <p className="settings-note">
              Saved. It’s on your <Link to="/tasks">to-do</Link> if you added it.
            </p>
          )}
        </div>
      )}

      {!atEnd && (
        <div className="row clarity-nav">
          <button
            type="button"
            className="btn ghost"
            disabled={step === 0}
            onClick={() => setStep(step - 1)}
          >
            <ArrowLeft size={16} /> Back
          </button>
          <button type="button" className="btn ghost" onClick={() => setStep(step + 1)}>
            Skip
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => setStep(step + 1)}
            disabled={!answers[step].trim()}
          >
            Next <ArrowRight size={16} />
          </button>
        </div>
      )}
    </Card>
  );
}

function Review({ s, onClose }: { s: ClaritySession; onClose: () => void }) {
  const remove = useClarity((st) => st.remove);
  return (
    <Card>
      <div className="clarity-top">
        <button type="button" className="btn ghost" onClick={onClose}>
          <ArrowLeft size={16} /> All sessions
        </button>
        <button
          type="button"
          className="icon-btn"
          aria-label="Delete session"
          onClick={() => {
            remove(s.id);
            onClose();
          }}
        >
          <Trash2 size={17} />
        </button>
      </div>
      <ul className="clarity-recap">
        {s.answers.map((x) => (
          <li key={x.q}>
            <small>{x.q}</small>
            <span>{x.a}</span>
          </li>
        ))}
      </ul>
      {s.next && (
        <p className="clarity-next">
          <span className="hand">Next step</span> {s.next}
        </p>
      )}
    </Card>
  );
}
