import { useRef, useState } from 'react';
import { Copy, Sparkles, Volume2, Wand2 } from 'lucide-react';
import { Card } from '@/components/Card';
import { useAssistantStore } from './assistantStore';
import { sendChat } from './providers';
import { loadApiKey } from './secretStore';
import {
  LANGUAGES,
  QUICK,
  textStats,
  toolPrompt,
  TOOLS,
  WRITING_SYSTEM,
  type ToolId,
} from './writing';

/** Rewrite, fix, shorten, translate. Quick tools work without AI; AI tools use your own key. */
export function WritingTools({ onConnect }: { onConnect: () => void }) {
  const { provider, model, hasKey } = useAssistantStore();
  const [text, setText] = useState('');
  const [result, setResult] = useState('');
  const [language, setLanguage] = useState('Hindi');
  const [busy, setBusy] = useState<ToolId | null>(null);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const abort = useRef<AbortController | null>(null);
  const stats = textStats(text);

  const run = async (tool: ToolId) => {
    if (!text.trim() || busy) return;
    setBusy(tool);
    setError('');
    abort.current = new AbortController();
    try {
      const apiKey = await loadApiKey();
      if (!apiKey) throw new Error('Connect an AI first.');
      const reply = await sendChat(
        {
          provider,
          model,
          apiKey,
          system: WRITING_SYSTEM,
          messages: [{ role: 'user', text: toolPrompt(tool, text, language) }],
        },
        abort.current.signal,
      );
      setResult(reply.trim());
    } catch (e) {
      if ((e as Error).name !== 'AbortError') setError((e as Error).message);
    } finally {
      setBusy(null);
    }
  };

  const speak = (t: string) => {
    if (!('speechSynthesis' in window)) return;
    speechSynthesis.cancel();
    speechSynthesis.speak(new SpeechSynthesisUtterance(t));
  };

  return (
    <>
      <Card title="Your text">
        <textarea
          className="write-input"
          rows={8}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste an email, a message, a caption, notes…"
          aria-label="Text to work on"
        />
        <p className="write-stats">
          {stats.words} words · {stats.characters} characters · {stats.sentences} sentences ·{' '}
          {stats.minutes} min read
          {stats.longSentences.length > 0 && (
            <span className="write-warn">
              {' '}
              · {stats.longSentences.length} long sentence
              {stats.longSentences.length > 1 ? 's' : ''}
            </span>
          )}
        </p>
        <div className="write-quick" role="group" aria-label="Quick tools, no AI">
          <button type="button" className="chip" onClick={() => setText(QUICK.tidy(text))}>
            <Wand2 size={13} /> Tidy spaces
          </button>
          <button type="button" className="chip" onClick={() => setText(QUICK.sentence(text))}>
            Sentence case
          </button>
          <button type="button" className="chip" onClick={() => setText(QUICK.title(text))}>
            Title Case
          </button>
          <button type="button" className="chip" onClick={() => setText(QUICK.upper(text))}>
            CAPITALS
          </button>
          <button type="button" className="chip" onClick={() => setText(QUICK.lower(text))}>
            lowercase
          </button>
          <button
            type="button"
            className="chip"
            disabled={!text.trim()}
            onClick={() => speak(text)}
          >
            <Volume2 size={13} /> Read aloud
          </button>
        </div>
      </Card>

      <Card title="With AI">
        {!hasKey ? (
          <p className="settings-note">
            Connect your own AI key to rewrite, fix grammar and translate.{' '}
            <button type="button" className="link-btn" onClick={onConnect}>
              Connect an AI
            </button>
          </p>
        ) : (
          <>
            <div className="write-tools">
              {TOOLS.filter((t) => t.id !== 'translate').map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className="btn ghost"
                  disabled={!text.trim() || !!busy}
                  onClick={() => void run(t.id)}
                >
                  {busy === t.id ? 'Working…' : t.label}
                </button>
              ))}
            </div>
            <div className="write-translate">
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                aria-label="Translate into"
              >
                {LANGUAGES.map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </select>
              <button
                type="button"
                className="btn ghost"
                disabled={!text.trim() || !!busy}
                onClick={() => void run('translate')}
              >
                {busy === 'translate' ? 'Working…' : `Translate to ${language}`}
              </button>
            </div>
            <p className="settings-note">
              Only the text above is sent, to your own AI key. Nothing from your planner goes with
              it.
            </p>
          </>
        )}
        {error && (
          <p role="alert" className="form-error">
            {error}
          </p>
        )}
      </Card>

      {result && (
        <Card title="Result">
          <div className="write-result">{result}</div>
          <div className="row write-result-actions">
            <button
              type="button"
              className="btn"
              onClick={() => {
                void navigator.clipboard?.writeText(result);
                setCopied(true);
                setTimeout(() => setCopied(false), 1500);
              }}
            >
              <Copy size={15} /> {copied ? 'Copied' : 'Copy'}
            </button>
            <button
              type="button"
              className="btn ghost"
              onClick={() => {
                setText(result);
                setResult('');
              }}
            >
              <Sparkles size={15} /> Use it and keep working
            </button>
            <button type="button" className="btn ghost" onClick={() => speak(result)}>
              <Volume2 size={15} /> Read aloud
            </button>
          </div>
        </Card>
      )}
    </>
  );
}
