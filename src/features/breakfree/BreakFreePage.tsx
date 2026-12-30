import { useEffect, useState, type FormEvent } from 'react';
import { AlertTriangle, ArrowLeft, Check, Phone, Plus, Trash2 } from 'lucide-react';
import { Card } from '@/components/Card';
import { PageHeader } from '@/components/PageHeader';
import { inr, parseAmount } from '@/lib/money';
import { today } from '@/lib/date';
import { useStoreReady } from '@/lib/storage/createCollection';
import {
  HELPLINES,
  KINDS,
  MILESTONES,
  QUIT_STEPS,
  SMOKE_TIMELINE,
  TIPS,
  type KindId,
} from './content';
import {
  bestMs,
  formatDuration,
  hoursSaved,
  labelOf,
  moneySaved,
  streakMs,
  topTriggers,
  totalFreeDays,
  useBreakFree,
  type Quit,
} from './breakFreeStore';
import { PrivateGate } from './PrivateGate';
import { Sos } from './Sos';
import './BreakFreePage.css';

const DAY = 86_400_000;

function useNow(ms = 1000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(id);
  }, [ms]);
  return now;
}

export function BreakFreePage() {
  return (
    <PrivateGate id="break-free" title="Break free">
      <BreakFreeInner />
    </PrivateGate>
  );
}

function BreakFreeInner() {
  const ready = useStoreReady(useBreakFree);
  const { quits, plainLabels, showOnToday, setPrefs } = useBreakFree();
  const [openId, setOpenId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const now = useNow();
  if (!ready) return null;

  const open = quits.find((q) => q.id === openId);
  if (open)
    return (
      <QuitDetail
        quit={open}
        label={labelOf(open, quits.indexOf(open), plainLabels)}
        onBack={() => setOpenId(null)}
      />
    );

  return (
    <>
      <PageHeader title="Break free" subtitle="Private. Never sent to AI. Locked with your PIN." />

      {quits.map((q, i) => {
        const days = Math.floor(streakMs(q, now) / DAY);
        const next = MILESTONES.find(([d]) => d > days);
        return (
          <button key={q.id} type="button" className="quit-card" onClick={() => setOpenId(q.id)}>
            <span className="quit-icon" aria-hidden>
              {plainLabels ? '🛡️' : KINDS[q.kind].icon}
            </span>
            <span className="tx-main">
              <b>{labelOf(q, i, plainLabels)}</b>
              <span className="quit-timer">Free for {formatDuration(streakMs(q, now))}</span>
              {next && (
                <small>
                  Next: {next[2]} {next[1]} in {Math.max(1, next[0] - days)} day
                  {next[0] - days === 1 ? '' : 's'}
                </small>
              )}
            </span>
          </button>
        );
      })}

      {adding ? (
        <AddQuit
          onDone={(id) => {
            setAdding(false);
            if (id) setOpenId(id);
          }}
        />
      ) : (
        <button type="button" className="btn" onClick={() => setAdding(true)}>
          <Plus size={18} aria-hidden /> Quit something
        </button>
      )}

      <Card title="Privacy">
        <label className="field check-field" style={{ alignSelf: 'start' }}>
          <input
            type="checkbox"
            checked={plainLabels}
            onChange={(e) => setPrefs({ plainLabels: e.target.checked })}
          />
          Plain labels (show “Goal A” instead of names)
        </label>
        <label className="field check-field" style={{ alignSelf: 'start' }}>
          <input
            type="checkbox"
            checked={showOnToday}
            onChange={(e) => setPrefs({ showOnToday: e.target.checked })}
          />
          Show my streak on the Today page
        </label>
        <p className="settings-note">
          Set a PIN in Settings and this page asks for it every time the app opens.
        </p>
      </Card>
    </>
  );
}

function AddQuit({ onDone }: { onDone: (id?: string) => void }) {
  const add = useBreakFree((s) => s.add);
  const [kind, setKind] = useState<KindId | null>(null);
  const [name, setName] = useState('');
  const [why, setWhy] = useState('');
  const [cost, setCost] = useState('');
  const [mins, setMins] = useState('');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!kind) return;
    const q = add(kind, {
      name: name.trim(),
      why: why.trim() ? [why.trim()] : [],
      costPerDay: parseAmount(cost),
      minsPerDay: parseAmount(mins),
    });
    onDone(q.id);
  };

  return (
    <Card title="What do you want to quit?">
      <form onSubmit={submit}>
        <div className="kind-grid" role="radiogroup" aria-label="Habit">
          {(Object.keys(KINDS) as KindId[]).map((k) => (
            <button
              key={k}
              type="button"
              role="radio"
              aria-checked={kind === k}
              className="kind"
              onClick={() => setKind(k)}
            >
              <span aria-hidden>{KINDS[k].icon}</span>
              {KINDS[k].label}
            </button>
          ))}
        </div>
        {kind === 'alcohol' && <AlcoholWarning />}
        {kind === 'other' && (
          <label className="field">
            Name it
            <input value={name} onChange={(e) => setName(e.target.value)} required />
          </label>
        )}
        {kind && (
          <>
            <label className="field">
              Why do you want to stop? (your own words)
              <input
                value={why}
                onChange={(e) => setWhy(e.target.value)}
                placeholder="For my health, my family, my money…"
              />
            </label>
            <div className="field-row">
              <label className="field">
                Money spent a day (₹)
                <input inputMode="numeric" value={cost} onChange={(e) => setCost(e.target.value)} />
              </label>
              <label className="field">
                Minutes spent a day
                <input inputMode="numeric" value={mins} onChange={(e) => setMins(e.target.value)} />
              </label>
            </div>
            <div className="row">
              <button type="submit" className="btn">
                Start my streak now
              </button>
              <button type="button" className="btn ghost" onClick={() => onDone()}>
                Cancel
              </button>
            </div>
          </>
        )}
      </form>
    </Card>
  );
}

function AlcoholWarning() {
  return (
    <p className="warning">
      <AlertTriangle size={16} aria-hidden /> If you drink heavily every day, stopping suddenly can
      be dangerous (shaking, seizures). Please talk to a doctor first so you can stop safely.
    </p>
  );
}

const TABS = ['Today', 'Progress', 'My plan', 'Learn'] as const;

function QuitDetail({ quit, label, onBack }: { quit: Quit; label: string; onBack: () => void }) {
  const { remove, pledge } = useBreakFree.getState();
  const now = useNow();
  const [tab, setTab] = useState<(typeof TABS)[number]>('Today');
  const [sos, setSos] = useState(false);
  const days = Math.floor(streakMs(quit, now) / DAY);
  const pledged = quit.pledges.includes(today());

  return (
    <>
      <button type="button" className="link-btn back-link" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden /> Break free
      </button>
      <section className="quit-hero">
        <small>{label}</small>
        <b>{formatDuration(streakMs(quit, now))}</b>
        <span>
          free · best {Math.floor(bestMs(quit, now) / DAY)} days · {totalFreeDays(quit, now)} free
          days in total
        </span>
      </section>

      <button type="button" className="sos-btn" onClick={() => setSos(true)}>
        I’m having an urge
      </button>

      <div className="tag-filter" role="tablist" aria-label="Sections">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={tab === t}
            aria-pressed={tab === t}
            className="chip"
            onClick={() => setTab(t)}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'Today' && (
        <>
          <Card title="Morning pledge">
            {pledged ? (
              <p className="settings-note">
                <Check size={14} aria-hidden /> You pledged today. Just for today.
              </p>
            ) : (
              <button type="button" className="btn" onClick={() => pledge(quit.id)}>
                Just for today, I won’t
              </button>
            )}
          </Card>
          <Card title="Why I’m doing this">
            {quit.why.length === 0 && (
              <p className="settings-note">
                Add your reasons in My plan. You’ll see them when an urge hits.
              </p>
            )}
            {quit.why.map((w) => (
              <p key={w} className="sos-reason small">
                “{w}”
              </p>
            ))}
          </Card>
        </>
      )}

      {tab === 'Progress' && (
        <>
          <div className="work-stats">
            <div>
              <b>{days}</b>
              <small>days now</small>
            </div>
            <div>
              <b>{inr(moneySaved(quit, now))}</b>
              <small>saved</small>
            </div>
            <div>
              <b>{hoursSaved(quit, now)}h</b>
              <small>won back</small>
            </div>
            <div>
              <b>{quit.urges.filter((u) => u.passed).length}</b>
              <small>urges beaten</small>
            </div>
          </div>
          <Card title="Milestones">
            <div className="badges">
              {MILESTONES.map(([d, l, icon]) => (
                <span key={d} className={`badge ${days >= d ? 'is-won' : ''}`}>
                  <span aria-hidden>{icon}</span>
                  {l}
                </span>
              ))}
            </div>
          </Card>
          <Card title="What sets it off">
            {topTriggers(quit).length === 0 && (
              <p className="settings-note">Log urges from the SOS screen to see your patterns.</p>
            )}
            {topTriggers(quit).map(([t, n]) => (
              <div key={t} className="cat-row">
                <span>{t}</span>
                <span>{n}×</span>
              </div>
            ))}
          </Card>
        </>
      )}

      {tab === 'My plan' && <PlanTab quit={quit} />}

      {tab === 'Learn' && (
        <>
          {quit.kind === 'alcohol' && <AlcoholWarning />}
          <Card title="What helps">
            <ul className="tips-list">
              {TIPS[quit.kind].map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </Card>
          {(quit.kind === 'smoking' || quit.kind === 'tobacco') && (
            <Card title="Your body after the last one">
              {SMOKE_TIMELINE.map(([when, what]) => (
                <div key={when} className="past-entry">
                  <small>{when}</small>
                  <p>{what}</p>
                </div>
              ))}
            </Card>
          )}
          <Card title="Urge surfing">
            <p className="settings-note">
              An urge rises, peaks and fades, usually within minutes. Instead of fighting it or
              giving in, notice it like a wave: where you feel it, how strong it is, how it changes.
              Each urge you ride out makes the next one weaker.
            </p>
          </Card>
          <Card title="Talk to someone (India, free)">
            {HELPLINES.map((h) => (
              <a key={h.number} className="helpline" href={`tel:${h.number}`}>
                <b>
                  <Phone size={14} aria-hidden /> {h.name} · {h.number}
                </b>
                <small>{h.about}</small>
              </a>
            ))}
            <p className="settings-note">In an emergency, call 112.</p>
          </Card>
        </>
      )}

      {tab === 'My plan' && (
        <button
          type="button"
          className="btn danger"
          onClick={() => {
            if (window.confirm('Delete this and all its history? This can’t be undone.')) {
              remove(quit.id);
              onBack();
            }
          }}
        >
          <Trash2 size={16} aria-hidden /> Delete this
        </button>
      )}

      {sos && <Sos quit={quit} onClose={() => setSos(false)} />}
    </>
  );
}

function PlanTab({ quit }: { quit: Quit }) {
  const update = useBreakFree((s) => s.update);
  const [why, setWhy] = useState('');
  const [ifText, setIf] = useState('');
  const [thenText, setThen] = useState('');
  const toggleStep = (id: string) =>
    update(quit.id, {
      steps: quit.steps.includes(id) ? quit.steps.filter((s) => s !== id) : [...quit.steps, id],
    });

  return (
    <>
      <Card title="7 steps to quit">
        <ul className="steps">
          {QUIT_STEPS.map((s) => (
            <li key={s.id}>
              <button
                type="button"
                role="checkbox"
                aria-checked={quit.steps.includes(s.id)}
                className="step"
                onClick={() => toggleStep(s.id)}
              >
                <span className="step-box">
                  {quit.steps.includes(s.id) && <Check size={12} strokeWidth={3} aria-hidden />}
                </span>
                <span>
                  <b>{s.title}</b>
                  <br />
                  <small className="muted">{s.why}</small>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </Card>

      <Card title="My reasons">
        {quit.why.map((w) => (
          <div key={w} className="check-list-row">
            <span>“{w}”</span>
            <button
              type="button"
              className="icon-btn"
              aria-label="Remove reason"
              onClick={() => update(quit.id, { why: quit.why.filter((x) => x !== w) })}
            >
              <Trash2 size={14} aria-hidden />
            </button>
          </div>
        ))}
        <form
          className="quick-add"
          onSubmit={(e) => {
            e.preventDefault();
            if (!why.trim()) return;
            update(quit.id, {
              why: [...quit.why, why.trim()],
              steps: [...new Set([...quit.steps, 'why'])],
            });
            setWhy('');
          }}
        >
          <input
            value={why}
            onChange={(e) => setWhy(e.target.value)}
            placeholder="Add a reason"
            aria-label="Add a reason"
          />
          <button type="submit" className="btn" disabled={!why.trim()}>
            Add
          </button>
        </form>
      </Card>

      <Card title="If-then plans">
        {quit.ifThen.map((p, i) => (
          <div key={i} className="check-list-row">
            <span>
              If {p.if}, then <b>{p.then}</b>.
            </span>
            <button
              type="button"
              className="icon-btn"
              aria-label="Remove plan"
              onClick={() => update(quit.id, { ifThen: quit.ifThen.filter((_, j) => j !== i) })}
            >
              <Trash2 size={14} aria-hidden />
            </button>
          </div>
        ))}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!ifText.trim() || !thenText.trim()) return;
            update(quit.id, {
              ifThen: [...quit.ifThen, { if: ifText.trim(), then: thenText.trim() }],
              steps: [...new Set([...quit.steps, 'ifthen'])],
            });
            setIf('');
            setThen('');
          }}
        >
          <div className="field-row">
            <label className="field">
              If…
              <input
                value={ifText}
                onChange={(e) => setIf(e.target.value)}
                placeholder="I feel bored at 10 pm"
              />
            </label>
            <label className="field">
              Then I’ll…
              <input
                value={thenText}
                onChange={(e) => setThen(e.target.value)}
                placeholder="take a shower and read"
              />
            </label>
          </div>
          <button type="submit" className="btn ghost" disabled={!ifText.trim() || !thenText.trim()}>
            Add plan
          </button>
        </form>
      </Card>

      <Card title="My support person">
        <div className="field-row">
          <label className="field">
            Name
            <input
              value={quit.support.name}
              onChange={(e) =>
                update(quit.id, { support: { ...quit.support, name: e.target.value } })
              }
            />
          </label>
          <label className="field">
            Phone
            <input
              type="tel"
              value={quit.support.phone}
              onChange={(e) =>
                update(quit.id, {
                  support: { ...quit.support, phone: e.target.value.replace(/[^\d+]/g, '') },
                })
              }
            />
          </label>
        </div>
        <p className="settings-note">You can call them straight from the SOS screen.</p>
      </Card>

      <Card title="Settings">
        <div className="field-row">
          <label className="field">
            Money a day (₹)
            <input
              inputMode="numeric"
              defaultValue={quit.costPerDay || ''}
              onBlur={(e) => update(quit.id, { costPerDay: parseAmount(e.target.value) })}
            />
          </label>
          <label className="field">
            Minutes a day
            <input
              inputMode="numeric"
              defaultValue={quit.minsPerDay || ''}
              onBlur={(e) => update(quit.id, { minsPerDay: parseAmount(e.target.value) })}
            />
          </label>
        </div>
        <label className="field">
          Free since
          <input
            type="date"
            max={today()}
            defaultValue={new Date(quit.start).toISOString().slice(0, 10)}
            onChange={(e) => {
              const t = new Date(`${e.target.value}T00:00:00`).getTime();
              if (t && t <= Date.now()) update(quit.id, { start: t });
            }}
          />
        </label>
      </Card>
    </>
  );
}
