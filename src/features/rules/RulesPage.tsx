import { offerUndo } from '@/features/undo/undoStore';
import { useState, type FormEvent } from 'react';
import { Check, Pin, PinOff, X } from 'lucide-react';
import { Card } from '@/components/Card';
import { PageHeader } from '@/components/PageHeader';
import { today } from '@/lib/date';
import { useStoreReady } from '@/lib/storage/createCollection';
import { keptStreak, MAX_PINNED, RULE_GROUPS, useRules, type RuleGroup } from './rulesStore';
import { RulesCheck } from './RulesCheck';
import { Reorder } from '@/components/Reorder';
import './RulesPage.css';

/** The rules you live by, grouped, with three pinned to Today and a nightly check. */
export function RulesPage() {
  const ready = useStoreReady(useRules);
  const { rules, checks, addRule, removeRule, togglePin } = useRules();
  const [text, setText] = useState('');
  const [group, setGroup] = useState<RuleGroup>('Mind');
  const day = today();
  const pinned = rules.filter((r) => r.pinned).length;
  const streak = keptStreak(rules, checks, day);

  if (!ready) return null;
  const add = (e: FormEvent) => {
    e.preventDefault();
    if (text.trim()) addRule(text.trim(), group);
    setText('');
  };

  return (
    <>
      <PageHeader
        title="My rules"
        subtitle={
          streak
            ? `${streak} day${streak > 1 ? 's' : ''} in a row, every rule kept`
            : 'Promises you keep to yourself'
        }
        sticker="shield"
      />

      <Card title="Did I keep my rules today?">
        <RulesCheck />
      </Card>

      <form className="row-form" onSubmit={add}>
        <input
          value={text}
          maxLength={60}
          placeholder="A rule, e.g. No spending on weekdays"
          aria-label="New rule"
          onChange={(e) => setText(e.target.value)}
        />
        <select
          value={group}
          aria-label="Group"
          onChange={(e) => setGroup(e.target.value as RuleGroup)}
        >
          {RULE_GROUPS.map((g) => (
            <option key={g}>{g}</option>
          ))}
        </select>
        <button type="submit" className="btn">
          Add
        </button>
      </form>
      <p className="settings-note">
        Pin up to {MAX_PINNED} rules to see them on Today. {pinned} of {MAX_PINNED} pinned.
      </p>

      <div className="rules-groups">
        {RULE_GROUPS.filter((g) => rules.some((r) => r.group === g)).map((g) => (
          <Card key={g} title={g}>
            <Reorder
              className="rules-list"
              items={rules.filter((r) => r.group === g)}
              label={(r) => r.text}
              onReorder={(next) =>
                useRules.setState((st) => ({
                  rules: [...st.rules.filter((r) => r.group !== g), ...next],
                }))
              }
            >
              {(r) => (
                <>
                  <span className="rules-text">
                    {checks[day]?.[r.id] && (
                      <Check size={14} className="rules-kept" aria-label="Kept today" />
                    )}
                    {r.text}
                  </span>
                  <button
                    type="button"
                    className="icon-btn"
                    aria-pressed={r.pinned}
                    aria-label={r.pinned ? `Unpin ${r.text}` : `Pin ${r.text} to Today`}
                    disabled={!r.pinned && pinned >= MAX_PINNED}
                    onClick={() => togglePin(r.id)}
                  >
                    {r.pinned ? <Pin size={16} className="rules-pin" /> : <PinOff size={16} />}
                  </button>
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label={`Remove ${r.text}`}
                    onClick={() => {
                      removeRule(r.id);
                      offerUndo('Rule deleted', () =>
                        useRules.setState((st) => ({ rules: [...st.rules, r] })),
                      );
                    }}
                  >
                    <X size={16} />
                  </button>
                </>
              )}
            </Reorder>
          </Card>
        ))}
      </div>
    </>
  );
}
