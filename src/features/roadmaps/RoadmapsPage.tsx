import { useState } from 'react';
import {
  ArrowLeft,
  Check,
  Crown,
  ExternalLink,
  Lock,
  Pencil,
  Play,
  Plus,
  SkipForward,
  Trash2,
  Trophy,
} from 'lucide-react';
import { Card } from '@/components/Card';
import { PageHeader } from '@/components/PageHeader';
import { Sheet } from '@/components/Sheet';
import { burstFrom } from '@/features/celebrate/confetti';
import { offerUndo } from '@/features/undo/undoStore';
import { useStoreReady } from '@/lib/storage/createCollection';
import {
  badges,
  COLORS,
  isOpen,
  parseOutline,
  passed,
  playerLevel,
  rankOf,
  stats,
  toOutline,
  totalXp,
  units,
  useRoadmaps,
  type Level,
  type LevelStatus,
  type Roadmap,
} from './roadmaps';
import { FileActions } from '@/components/FileActions';
import { exportJson, exportMarkdown, importRoadmaps } from './roadmapFiles';
import { TEMPLATES } from './templates';
import './RoadmapsPage.css';

function createRoadmap(title: string, outline: string, color: string) {
  return useRoadmaps
    .getState()
    .save({ title, color, levels: parseOutline(outline), created: Date.now() });
}

function setLevel(r: Roadmap, id: string, change: Partial<Level>) {
  useRoadmaps
    .getState()
    .save({ ...r, levels: r.levels.map((l) => (l.id === id ? { ...l, ...change } : l)) });
}

function markLevel(r: Roadmap, id: string, status: LevelStatus) {
  setLevel(r, id, { status, doneAt: status === 'done' ? Date.now() : null });
}

/** Anything you want to learn, as a path you play level by level. */
export function RoadmapsPage() {
  const ready = useStoreReady(useRoadmaps);
  const list = useRoadmaps((s) => s.items);
  const [openId, setOpenId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const open = list.find((r) => r.id === openId);
  if (!ready) return null;
  if (open) return <Path r={open} onBack={() => setOpenId(null)} />;

  const xp = totalXp(list);
  const p = playerLevel(xp);
  const active = list.filter((r) => !r.levels.every(passed)).length;

  return (
    <>
      <PageHeader
        title="Roadmaps"
        subtitle={
          list.length
            ? `${active} in progress · ${xp} XP`
            : 'Learn anything as a path, level by level'
        }
        actions={
          <button type="button" className="btn" onClick={() => setCreating(true)}>
            <Plus size={16} /> New roadmap
          </button>
        }
      />
      <div className="rm-files">
        <FileActions
          imports={[
            {
              label: 'Import a roadmap (.md, .txt, .json)',
              accept: '.md,.markdown,.txt,.json',
              read: importRoadmaps,
            },
          ]}
          exports={
            list.length
              ? [
                  {
                    label: 'Export all roadmaps (.json)',
                    run: () => exportJson(list, 'daycraft-roadmaps'),
                  },
                ]
              : []
          }
        />
      </div>

      <section className="rm-player">
        <div className="rm-lv">
          <span>Level</span>
          <b>{p.level}</b>
        </div>
        <div className="rm-player-main">
          <div className="rm-player-top">
            <h2>{rankOf(p.level)}</h2>
            <small>
              {p.into} / {p.need} XP to level {p.level + 1}
            </small>
          </div>
          <div className="goal-bar" aria-hidden>
            <i style={{ width: `${(p.into / p.need) * 100}%` }} />
          </div>
          <ul className="rm-badges">
            {badges(list).map((b) => (
              <li
                key={b.name}
                className={b.on ? 'on' : ''}
                title={`${b.name}: ${b.how}${b.on ? '' : ' (locked)'}`}
              >
                {b.on ? <Trophy size={16} /> : <Lock size={14} />}
                <small>{b.name}</small>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {list.length === 0 ? (
        <Card>
          <p className="settings-note">Pick a ready-made path below, or paste your own outline.</p>
          <NewRoadmap onMade={(id) => setOpenId(id)} />
        </Card>
      ) : (
        <div className="rm-list">
          {list.map((r) => {
            const s = stats(r);
            const next = r.levels[s.current];
            return (
              <button
                key={r.id}
                type="button"
                className="rm-card"
                style={{ '--rm': r.color } as React.CSSProperties}
                onClick={() => setOpenId(r.id)}
              >
                <b>{r.title}</b>
                <span className="settings-note">
                  {s.done} of {s.total} levels · {units(r.levels).length} units
                </span>
                <div className="goal-bar" aria-hidden>
                  <i style={{ width: `${s.pct}%`, background: r.color }} />
                </div>
                <small>{next ? `Next: ${next.title}` : 'Complete 🎉'}</small>
              </button>
            );
          })}
        </div>
      )}

      <Sheet open={creating} title="New roadmap" onClose={() => setCreating(false)}>
        <NewRoadmap
          onMade={(id) => {
            setCreating(false);
            setOpenId(id);
          }}
        />
      </Sheet>
    </>
  );
}

function NewRoadmap({ onMade }: { onMade: (id: string) => void }) {
  const [tab, setTab] = useState<'template' | 'paste'>('template');
  const [color, setColor] = useState(COLORS[0]);
  const [title, setTitle] = useState('');
  const [outline, setOutline] = useState('');
  const preview = parseOutline(outline);

  return (
    <div className="rm-new">
      <div className="segmented" role="group" aria-label="How to start">
        <button type="button" aria-pressed={tab === 'template'} onClick={() => setTab('template')}>
          Ready-made
        </button>
        <button type="button" aria-pressed={tab === 'paste'} onClick={() => setTab('paste')}>
          My own outline
        </button>
      </div>
      <div className="rm-colors" role="radiogroup" aria-label="Colour">
        {COLORS.map((c) => (
          <button
            key={c}
            type="button"
            role="radio"
            aria-checked={color === c}
            aria-label={c}
            style={{ background: c }}
            onClick={() => setColor(c)}
          />
        ))}
      </div>
      {tab === 'template' ? (
        <div className="rm-templates">
          {TEMPLATES.map((t) => {
            const lv = parseOutline(t.outline);
            return (
              <button
                key={t.title}
                type="button"
                className="rm-tpl"
                onClick={() => onMade(createRoadmap(t.title, t.outline, color).id)}
              >
                <b>{t.title}</b>
                <small>
                  {lv.length} levels · {units(lv).length} units
                </small>
              </button>
            );
          })}
        </div>
      ) : (
        <>
          <label className="field">
            Name
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Learn video editing"
            />
          </label>
          <label className="field">
            Outline
            <textarea
              rows={9}
              value={outline}
              onChange={(e) => setOutline(e.target.value)}
              placeholder={
                'Basics:\n- Cuts and trims\n- Adding music\n- ! Edit a 30-second reel\nColour:\n- Colour correction'
              }
            />
          </label>
          <p className="settings-note">
            A line ending in “:” starts a unit. Each “- item” is a level. Start with “!” for a boss
            level. Paste links too.
            {preview.length > 0 && ` ${preview.length} levels in ${units(preview).length} units.`}
          </p>
          <p className="settings-note">Or bring in a file you already have:</p>
          <FileActions
            label="Import a file"
            imports={[
              {
                label: 'Markdown, text or Daycraft JSON',
                accept: '.md,.markdown,.txt,.json',
                read: (text, name) => {
                  const msg = importRoadmaps(text, name);
                  const made = useRoadmaps.getState().items.at(-1);
                  if (msg.startsWith('Added') && made) onMade(made.id);
                  return msg;
                },
              },
            ]}
          />
          <button
            type="button"
            className="btn"
            disabled={!title.trim() || !preview.length}
            onClick={() => onMade(createRoadmap(title.trim(), outline, color).id)}
          >
            Create roadmap
          </button>
        </>
      )}
    </div>
  );
}

/** The roadmap as a winding path of levels, grouped in units. */
function Path({ r, onBack }: { r: Roadmap; onBack: () => void }) {
  const [pick, setPick] = useState<Level | null>(null);
  const [editing, setEditing] = useState(false);
  const [outline, setOutline] = useState('');
  const s = stats(r);
  const picked = pick && r.levels.find((l) => l.id === pick.id);
  const pickedIndex = picked ? r.levels.indexOf(picked) : -1;

  const remove = () => {
    useRoadmaps.getState().remove(r.id);
    offerUndo(`Deleted ${r.title}`, () => useRoadmaps.getState().addMany([r]));
    onBack();
  };

  return (
    <div style={{ '--rm': r.color } as React.CSSProperties}>
      <div className="rm-path-top">
        <button type="button" className="btn ghost" onClick={onBack}>
          <ArrowLeft size={16} /> All roadmaps
        </button>
        <div className="row">
          <FileActions
            label="Export"
            exports={[
              { label: 'Markdown checklist (.md)', run: () => exportMarkdown(r) },
              {
                label: 'Daycraft file (.json)',
                run: () => exportJson([r], r.title.toLowerCase().replace(/\W+/g, '-')),
              },
            ]}
          />
          <button
            type="button"
            className="icon-btn"
            aria-label="Edit as outline"
            onClick={() => {
              setOutline(toOutline(r));
              setEditing(true);
            }}
          >
            <Pencil size={17} />
          </button>
          <button type="button" className="icon-btn" aria-label="Delete roadmap" onClick={remove}>
            <Trash2 size={17} />
          </button>
        </div>
      </div>
      <PageHeader title={r.title} subtitle={`${s.done} of ${s.total} levels · ${s.pct}%`} />
      <div className="goal-bar rm-bar" aria-hidden>
        <i style={{ width: `${s.pct}%`, background: r.color }} />
      </div>

      <div className="rm-path">
        {units(r.levels).map((u, ui) => {
          const unitDone = u.items.every(({ l }) => passed(l));
          return (
            <section key={`${u.name}-${ui}`} className="rm-unit">
              <header className={unitDone ? 'done' : ''}>
                <small>Unit {ui + 1}</small>
                <h2>{u.name}</h2>
                {unitDone && <Check size={18} />}
              </header>
              <ol>
                {u.items.map(({ l, i }) => {
                  const open = isOpen(r, i);
                  const current = i === s.current;
                  // A gentle zig-zag, like a game map
                  const shift = [0, 38, 58, 38, 0, -38, -58, -38][i % 8];
                  return (
                    <li key={l.id} style={{ '--x': `${shift}px` } as React.CSSProperties}>
                      <button
                        type="button"
                        className={`rm-node ${l.status}${l.boss ? ' boss' : ''}${current ? ' current' : ''}${open ? '' : ' locked'}`}
                        aria-label={`${l.title}${l.boss ? ', boss level' : ''}, ${open ? l.status : 'locked'}`}
                        onClick={() => setPick(l)}
                      >
                        {l.status === 'done' ? (
                          <Check size={l.boss ? 26 : 20} />
                        ) : !open ? (
                          <Lock size={16} />
                        ) : l.boss ? (
                          <Crown size={24} />
                        ) : l.status === 'skipped' ? (
                          <SkipForward size={18} />
                        ) : (
                          <span>{i + 1}</span>
                        )}
                      </button>
                      <span className="rm-node-label">{l.title}</span>
                    </li>
                  );
                })}
              </ol>
            </section>
          );
        })}
        {s.pct === 100 && (
          <p className="rm-finish">
            <Trophy size={28} /> Roadmap complete. +100 XP
          </p>
        )}
      </div>

      <Sheet
        open={!!picked}
        title={picked?.boss ? 'Boss level' : `Level ${pickedIndex + 1}`}
        onClose={() => setPick(null)}
      >
        {picked && (
          <div className="rm-level">
            <input
              className="rm-level-title"
              value={picked.title}
              aria-label="Level name"
              onChange={(e) => setLevel(r, picked.id, { title: e.target.value })}
            />
            <small className="settings-note">{picked.unit}</small>
            <textarea
              rows={3}
              value={picked.notes}
              placeholder="Notes, what to practise, resources…"
              aria-label="Notes"
              onChange={(e) => setLevel(r, picked.id, { notes: e.target.value })}
            />
            <input
              value={picked.link}
              placeholder="Link to a video, course or article"
              aria-label="Link"
              onChange={(e) => setLevel(r, picked.id, { link: e.target.value })}
            />
            {/^https?:\/\//.test(picked.link) && (
              <a href={picked.link} target="_blank" rel="noreferrer" className="btn ghost">
                <ExternalLink size={15} /> Open link
              </a>
            )}
            <label className="check-field">
              <input
                type="checkbox"
                checked={picked.boss}
                onChange={(e) => setLevel(r, picked.id, { boss: e.target.checked })}
              />
              Boss level (a bigger test, 50 XP)
            </label>
            {!isOpen(r, pickedIndex) && (
              <p className="settings-note">
                Finish or skip the levels before this one to open it. You can still mark it done.
              </p>
            )}
            <div className="row rm-level-actions">
              {picked.status !== 'learning' && picked.status !== 'done' && (
                <button
                  type="button"
                  className="btn ghost"
                  onClick={() => markLevel(r, picked.id, 'learning')}
                >
                  <Play size={15} /> Start learning
                </button>
              )}
              {picked.status !== 'done' ? (
                <button
                  type="button"
                  className="btn"
                  onClick={(e) => {
                    markLevel(r, picked.id, 'done');
                    burstFrom(e.currentTarget, {
                      count: picked.boss ? 70 : 30,
                      spread: picked.boss ? 2 : 1,
                    });
                    setPick(null);
                  }}
                >
                  <Check size={15} /> Done (+{picked.boss ? 50 : 10} XP)
                </button>
              ) : (
                <button
                  type="button"
                  className="btn ghost"
                  onClick={() => markLevel(r, picked.id, 'todo')}
                >
                  Not done yet
                </button>
              )}
              {picked.status !== 'skipped' && picked.status !== 'done' && (
                <button
                  type="button"
                  className="btn ghost"
                  onClick={() => markLevel(r, picked.id, 'skipped')}
                >
                  <SkipForward size={15} /> Skip
                </button>
              )}
            </div>
          </div>
        )}
      </Sheet>

      <Sheet open={editing} title="Edit as outline" onClose={() => setEditing(false)}>
        <div className="rm-new">
          <textarea
            rows={14}
            value={outline}
            onChange={(e) => setOutline(e.target.value)}
            aria-label="Outline"
          />
          <p className="settings-note">
            Levels keep their progress when their name stays the same.
          </p>
          <button
            type="button"
            className="btn"
            onClick={() => {
              const old = new Map(r.levels.map((l) => [l.title, l]));
              const levels = parseOutline(outline).map((l) => {
                const was = old.get(l.title);
                return was
                  ? {
                      ...l,
                      id: was.id,
                      status: was.status,
                      doneAt: was.doneAt,
                      notes: was.notes || l.notes,
                    }
                  : l;
              });
              useRoadmaps.getState().save({ ...r, levels });
              setEditing(false);
            }}
          >
            Save
          </button>
        </div>
      </Sheet>
    </div>
  );
}
