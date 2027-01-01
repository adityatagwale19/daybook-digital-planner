import { useState } from 'react';
import { Card } from '@/components/Card';
import { PageHeader } from '@/components/PageHeader';
import { burstFrom } from '@/features/celebrate/confetti';
import { today } from '@/lib/date';
import { useStoreReady } from '@/lib/storage/createCollection';
import { affirmationFor, SIX_NINE, sixNineStreak, useManifest } from './manifestStore';
import './ManifestPage.css';

const TABS = ['Affirm', '3-6-9', 'Script', 'Grateful'] as const;

/** Four small practices for the dreamer: affirmations, 3-6-9, scripting and gratitude. */
export function ManifestPage() {
  const ready = useStoreReady(useManifest);
  const [tab, setTab] = useState<(typeof TABS)[number]>('Affirm');
  if (!ready) return null;
  return (
    <>
      <PageHeader title="Manifest" subtitle="Say it, write it, live it" sticker="sparkle" />
      <div className="segmented manifest-tabs" role="tablist">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={t === tab}
            aria-pressed={t === tab}
            onClick={() => setTab(t)}
          >
            {t}
          </button>
        ))}
      </div>
      {tab === 'Affirm' && <Affirm />}
      {tab === '3-6-9' && <SixNine />}
      {tab === 'Script' && <Script />}
      {tab === 'Grateful' && <Grateful />}
    </>
  );
}

function Affirm() {
  const { affirmations, setAffirmations } = useManifest();
  const [text, setText] = useState(() => affirmations.join('\n'));
  const todays = affirmationFor(affirmations, today());
  return (
    <>
      {todays && (
        <figure className="manifest-today">
          <figcaption className="hand">Today’s affirmation</figcaption>
          <blockquote>{todays}</blockquote>
        </figure>
      )}
      <Card title="My affirmations">
        <p className="settings-note">
          One per line, in the present tense, as if it’s already true.
        </p>
        <textarea
          rows={7}
          value={text}
          aria-label="Affirmations, one per line"
          onChange={(e) => {
            setText(e.target.value);
            setAffirmations(
              e.target.value
                .split('\n')
                .map((l) => l.trim())
                .filter(Boolean),
            );
          }}
        />
      </Card>
    </>
  );
}

function SixNine() {
  const day = today();
  const { wish, setWish, sixNine, write369 } = useManifest();
  const counts = sixNine[day] ?? [0, 0, 0];
  const streak = sixNineStreak(sixNine, day);
  return (
    <Card title="The 3-6-9 method">
      <p className="settings-note">
        Write one wish 3 times in the morning, 6 in the afternoon and 9 at night. Tap each time you
        write it. Many people keep it up for 33 or 45 days.
      </p>
      <input
        className="manifest-wish"
        value={wish}
        maxLength={90}
        placeholder="I am so happy now that…"
        aria-label="Your wish"
        onChange={(e) => setWish(e.target.value)}
      />
      <div className="six-nine">
        {SIX_NINE.map(({ label, times }, slot) => (
          <div key={label} className="six-nine-row">
            <span className="six-nine-label">{label}</span>
            <div className="six-nine-dots">
              {Array.from({ length: times }, (_, i) => (
                <button
                  key={i}
                  type="button"
                  className="six-nine-dot"
                  aria-pressed={i < counts[slot]}
                  aria-label={`${label}, time ${i + 1}`}
                  disabled={!wish.trim() || i !== counts[slot]}
                  onClick={(e) => {
                    write369(day, slot as 0 | 1 | 2);
                    if (i + 1 === times) burstFrom(e.currentTarget, { count: 20 });
                  }}
                />
              ))}
            </div>
            <span className="chip">
              {counts[slot]}/{times}
            </span>
          </div>
        ))}
      </div>
      <p className="hand manifest-streak">
        {streak ? `${streak} day${streak > 1 ? 's' : ''} in a row` : 'Day 1 starts today'}
      </p>
    </Card>
  );
}

function Script() {
  const day = today();
  const { scripts, setScript } = useManifest();
  const past = Object.entries(scripts)
    .filter(([d, t]) => d !== day && t.trim())
    .sort(([a], [b]) => b.localeCompare(a))
    .slice(0, 5);
  return (
    <>
      <Card title="Script your dream day">
        <p className="settings-note">
          Write about a day in your dream life as if it already happened. Use “I am”, “I have”, “I
          feel”. Details make it real.
        </p>
        <textarea
          className="lined"
          rows={10}
          value={scripts[day] ?? ''}
          placeholder="I woke up in my own home, the sun coming through…"
          aria-label="Today's script"
          onChange={(e) => setScript(day, e.target.value)}
        />
      </Card>
      {past.length > 0 && (
        <Card title="Earlier scripts">
          {past.map(([d, t]) => (
            <details key={d} className="manifest-past">
              <summary>
                {new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'long' })}
              </summary>
              <p>{t}</p>
            </details>
          ))}
        </Card>
      )}
    </>
  );
}

function Grateful() {
  const day = today();
  const { gratitude, setGratitude } = useManifest();
  const lines = gratitude[day] ?? ['', '', ''];
  const daysWritten = Object.values(gratitude).filter((g) => g.some((l) => l.trim())).length;
  return (
    <Card title="Three things I’m grateful for">
      {lines.map((l, i) => (
        <label key={i} className="manifest-grateful">
          <span className="hand">{i + 1}.</span>
          <input
            value={l}
            maxLength={100}
            placeholder={
              [
                'Someone who made today better',
                'Something small that went right',
                'Something about me',
              ][i]
            }
            onChange={(e) => setGratitude(day, i, e.target.value)}
          />
        </label>
      ))}
      <p className="hand manifest-streak">
        {daysWritten
          ? `${daysWritten} day${daysWritten > 1 ? 's' : ''} of gratitude so far`
          : 'Your first page of gratitude'}
      </p>
    </Card>
  );
}
