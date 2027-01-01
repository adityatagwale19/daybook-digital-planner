import { FileActions } from '@/components/FileActions';
import { exportDiary } from '@/features/io/pageFiles';
import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { ChevronLeft, ChevronRight, Lock, Mic, Search, Sparkles, Square } from 'lucide-react';
import { Card } from '@/components/Card';
import { PageHeader } from '@/components/PageHeader';
import { addDays, parseYmd, relativeDay, today, toYmd } from '@/lib/date';
import {
  entryOf,
  hasWriting,
  MOODS,
  promptFor,
  useDiaryStore,
  wordCount,
  writingStreak,
  type DiaryEntry,
} from './diaryStore';
import { useRecorder } from './useRecorder';
import { VoicePlayer } from './VoicePlayer';
import { Empty } from '@/components/Empty';
import './DiaryPage.css';

const isYmd = (v: string | null): v is string => !!v && /^\d{4}-\d{2}-\d{2}$/.test(v);

/** The same date a month or a year earlier (clamped to the end of shorter months). */
function monthsBack(day: string, months: number): string {
  const d = parseYmd(day);
  const target = new Date(d.getFullYear(), d.getMonth() - months, 1);
  const last = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  target.setDate(Math.min(d.getDate(), last));
  return toYmd(target);
}

export function DiaryPage() {
  const entries = useDiaryStore((s) => s.entries);
  const updateEntry = useDiaryStore((s) => s.updateEntry);
  const addVoice = useDiaryStore((s) => s.addVoice);
  const removeVoice = useDiaryStore((s) => s.removeVoice);

  const [params, setParams] = useSearchParams();
  const now = today();
  const day = isYmd(params.get('d')) && params.get('d')! <= now ? params.get('d')! : now;
  const goTo = (d: string) => setParams(d === now ? {} : { d }, { replace: true });

  const [query, setQuery] = useState('');
  const entry = entryOf(entries, day);
  const recorder = useRecorder((blob, secs) => void addVoice(day, blob, secs));

  const allDays = Object.keys(entries).filter((d) => hasWriting(entries[d]));
  const q = query.trim().toLowerCase();
  const past = allDays
    .filter((d) => d !== day && (!q || entries[d].text.toLowerCase().includes(q)))
    .sort()
    .reverse()
    .slice(0, 30);
  const onThisDay = [
    ['A month ago', monthsBack(day, 1)],
    ['A year ago', monthsBack(day, 12)],
  ].filter(([, d]) => hasWriting(entries[d]));

  const setGratitude = (i: number, value: string) => {
    const g = [...entry.gratitude];
    g[i] = value;
    updateEntry(day, { gratitude: g });
  };

  const prompt = promptFor(day);

  return (
    <>
      <PageHeader
        title="Diary"
        subtitle={`${writingStreak(entries, now)} day writing streak · ${allDays.length} ${allDays.length === 1 ? 'entry' : 'entries'}`}
      />
      <div className="page-files">
        <FileActions exports={[{ label: 'Whole diary (.md)', run: exportDiary }]} />
      </div>

      <div className="diary-nav">
        <button
          type="button"
          className="icon-btn"
          aria-label="Previous day"
          onClick={() => goTo(addDays(day, -1))}
        >
          <ChevronLeft size={20} aria-hidden />
        </button>
        <b>
          {day === now
            ? 'Today'
            : parseYmd(day).toLocaleDateString('en-IN', {
                weekday: 'short',
                day: 'numeric',
                month: 'long',
              })}
        </b>
        <button
          type="button"
          className="icon-btn"
          aria-label="Next day"
          disabled={day >= now}
          onClick={() => goTo(addDays(day, 1))}
        >
          <ChevronRight size={20} aria-hidden />
        </button>
      </div>

      <Card>
        <div className="mood-row" role="radiogroup" aria-label="Mood">
          {MOODS.map((m) => (
            <button
              key={m.value}
              type="button"
              role="radio"
              aria-checked={entry.mood === m.value}
              className="mood"
              onClick={() => updateEntry(day, { mood: entry.mood === m.value ? null : m.value })}
            >
              <span aria-hidden>{m.emoji}</span>
              {m.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="chip diary-prompt"
          onClick={() =>
            updateEntry(day, {
              text: entry.text ? `${entry.text.trimEnd()}\n\n${prompt}\n` : `${prompt}\n`,
            })
          }
        >
          <Sparkles size={14} aria-hidden /> {prompt}
        </button>

        <textarea
          className="diary-text"
          rows={9}
          value={entry.text}
          onChange={(e) => updateEntry(day, { text: e.target.value })}
          placeholder="How was your day? Write freely. It saves as you type."
          aria-label="Diary entry"
        />
        <p className="diary-foot">
          <span>{wordCount(entry.text)} words</span>
          <span>
            <Lock size={12} aria-hidden /> Stays on this device. Never sent to AI unless you allow
            it.
          </span>
        </p>
      </Card>

      <Card title="Three good things">
        {entry.gratitude.map((g, i) => (
          <input
            key={i}
            className="gratitude"
            value={g}
            onChange={(e) => setGratitude(i, e.target.value)}
            placeholder={
              ['A small win', 'Someone you’re thankful for', 'Something that made you smile'][i]
            }
            aria-label={`Good thing ${i + 1}`}
          />
        ))}
      </Card>

      <Card title="Voice notes">
        <div className="voice-rec">
          <button
            type="button"
            className={`rec-btn ${recorder.recording ? 'is-on' : ''}`}
            onClick={recorder.recording ? recorder.stop : recorder.start}
            aria-label={recorder.recording ? 'Stop recording' : 'Record a voice note'}
          >
            {recorder.recording ? <Square size={18} aria-hidden /> : <Mic size={20} aria-hidden />}
          </button>
          <span>
            {recorder.recording
              ? `Recording… ${Math.floor(recorder.seconds / 60)}:${String(recorder.seconds % 60).padStart(2, '0')}`
              : 'Too tired to type? Just talk.'}
          </span>
        </div>
        {recorder.error && <p className="today-notice">{recorder.error}</p>}
        {entry.voice.map((v) => (
          <VoicePlayer key={v.id} note={v} onDelete={() => void removeVoice(day, v.id)} />
        ))}
      </Card>

      {onThisDay.length > 0 && (
        <Card title="On this day">
          {onThisDay.map(([label, d]) => (
            <PastEntry key={d} label={label} entry={entries[d]} onOpen={() => goTo(d)} />
          ))}
        </Card>
      )}

      {allDays.length > 1 && (
        <Card title="Past entries">
          <label className="search-box">
            <Search size={18} aria-hidden />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search your diary"
              aria-label="Search your diary"
            />
          </label>
          {past.map((d) => (
            <PastEntry key={d} label={relativeDay(d)} entry={entries[d]} onOpen={() => goTo(d)} />
          ))}
          {past.length === 0 && <Empty sticker="notebook">No entries match.</Empty>}
        </Card>
      )}
    </>
  );
}

function PastEntry({
  label,
  entry,
  onOpen,
}: {
  label: string;
  entry: DiaryEntry;
  onOpen: () => void;
}) {
  const mood = MOODS.find((m) => m.value === entry.mood);
  return (
    <button type="button" className="past-entry" onClick={onOpen}>
      <small>
        {label}
        {mood && ` · ${mood.emoji} ${mood.label}`}
        {entry.voice.length > 0 && ` · 🎙️ ${entry.voice.length}`}
      </small>
      <p>{entry.text.slice(0, 160) || entry.gratitude.filter(Boolean).join(' · ')}</p>
    </button>
  );
}
