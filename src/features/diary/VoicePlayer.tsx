import { useEffect, useState } from 'react';
import { get } from 'idb-keyval';
import { Trash2 } from 'lucide-react';
import { voiceKey, type VoiceNote } from './diaryStore';

/** Plays one stored voice note. The blob is loaded from IndexedDB on demand. */
export function VoicePlayer({ note, onDelete }: { note: VoiceNote; onDelete: () => void }) {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    let objectUrl: string | null = null;
    let cancelled = false;
    void get<Blob>(voiceKey(note.id)).then((blob) => {
      if (!blob || cancelled) return;
      objectUrl = URL.createObjectURL(blob);
      setUrl(objectUrl);
    });
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [note.id]);

  const time = new Date(note.created).toLocaleTimeString('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
  });

  return (
    <div className="voice-note">
      <span className="voice-meta">
        {time} · {Math.floor(note.seconds / 60)}:{String(note.seconds % 60).padStart(2, '0')}
      </span>
      {url ? (
        <audio controls src={url} preload="metadata" />
      ) : (
        <span className="voice-meta">Loading…</span>
      )}
      <button type="button" className="icon-btn" aria-label="Delete voice note" onClick={onDelete}>
        <Trash2 size={16} aria-hidden />
      </button>
    </div>
  );
}
