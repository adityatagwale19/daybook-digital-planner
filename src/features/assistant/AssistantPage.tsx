import { useRef, useState, type FormEvent } from 'react';
import { ExternalLink, Lock, Send, ShieldCheck } from 'lucide-react';
import { Card } from '@/components/Card';
import { PageHeader } from '@/components/PageHeader';
import { useStoreReady } from '@/lib/storage/createCollection';
import { useAssistantStore } from './assistantStore';
import { buildContext, SHAREABLE, SYSTEM_PROMPT } from './context';
import { PROVIDERS, sendChat, type ChatMessage, type ProviderId } from './providers';
import { forgetApiKey, loadApiKey, saveApiKey } from './secretStore';
import { WritingTools } from './WritingTools';
import './AssistantPage.css';

const STARTERS = [
  'Plan my day around my calendar',
  'What should I focus on this week?',
  'Which habit am I missing most?',
  'Am I on track with my spending?',
  'Break my biggest goal into small steps',
];

/** Ask Daybook: chat with your own AI key about your plans. Diary and Break free are never sent. */
export function AssistantPage() {
  const ready = useStoreReady(useAssistantStore);
  const hasKey = useAssistantStore((s) => s.hasKey);
  const [editing, setEditing] = useState(false);
  const [tab, setTab] = useState<'chat' | 'write'>('chat');
  if (!ready) return null;

  return (
    <>
      <PageHeader title="Ask Daybook" subtitle="Your planner, with an AI helper you control" />
      <div className="segmented assist-tabs" role="tablist" aria-label="Assistant">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'chat'}
          aria-pressed={tab === 'chat'}
          onClick={() => setTab('chat')}
        >
          Chat
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'write'}
          aria-pressed={tab === 'write'}
          onClick={() => setTab('write')}
        >
          Writing tools
        </button>
      </div>
      {editing || (tab === 'chat' && !hasKey) ? (
        <Setup onDone={() => setEditing(false)} />
      ) : tab === 'write' ? (
        <WritingTools onConnect={() => setEditing(true)} />
      ) : (
        <Chat onSettings={() => setEditing(true)} />
      )}
    </>
  );
}

function Setup({ onDone }: { onDone: () => void }) {
  const { provider, model, share, hasKey, update } = useAssistantStore();
  const [key, setKey] = useState('');
  const [error, setError] = useState('');

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (key.trim()) {
      if (key.trim().length < 20) {
        setError('That key looks too short. Copy the whole key.');
        return;
      }
      await saveApiKey(key.trim());
      update({ hasKey: true });
    }
    if (key.trim() || hasKey) onDone();
  };

  const forget = async () => {
    await forgetApiKey();
    update({ hasKey: false });
    setKey('');
  };

  return (
    <form onSubmit={(e) => void save(e)}>
      <Card title="Connect an AI">
        <p className="settings-note">
          Use your own API key. Daybook talks straight to the AI company from this device; there is
          no Daybook server in between. You pay the AI company for what you use.
        </p>
        <div className="segmented" role="group" aria-label="AI provider">
          {(Object.keys(PROVIDERS) as ProviderId[]).map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={provider === id}
              onClick={() => update({ provider: id, model: PROVIDERS[id].model })}
            >
              {PROVIDERS[id].name}
            </button>
          ))}
        </div>
        <label className="field">
          <span>
            API key {hasKey && '(saved, leave empty to keep it)'} ·{' '}
            <a
              href={PROVIDERS[provider].keyUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="link-btn"
            >
              Get a key <ExternalLink size={12} aria-hidden />
            </a>
          </span>
          <input
            type="password"
            autoComplete="off"
            value={key}
            placeholder={PROVIDERS[provider].keyHelp}
            onChange={(e) => {
              setKey(e.target.value);
              setError('');
            }}
          />
        </label>
        <label className="field">
          <span>Model</span>
          <input value={model} onChange={(e) => update({ model: e.target.value.trim() })} />
        </label>
        {error && (
          <p role="alert" className="form-error">
            {error}
          </p>
        )}
        <p className="settings-note">
          <Lock size={13} aria-hidden /> The key is encrypted on this device and is never put in
          backups.
        </p>
      </Card>

      <Card title="What Ask Daybook can see">
        <div className="check-list">
          {SHAREABLE.map(({ id, label }) => (
            <label key={id} className="check-list-row share-row">
              <input
                type="checkbox"
                checked={share.includes(id)}
                onChange={() =>
                  update({
                    share: share.includes(id) ? share.filter((s) => s !== id) : [...share, id],
                  })
                }
              />
              {label}
            </label>
          ))}
        </div>
        <p className="settings-note">
          <ShieldCheck size={13} aria-hidden /> Your diary and Break free are never sent. Only
          titles, dates and totals are shared, never notes.
        </p>
      </Card>

      <div className="row">
        <button type="submit" className="btn" disabled={!key.trim() && !hasKey}>
          {hasKey ? 'Save' : 'Connect'}
        </button>
        {hasKey && (
          <button type="button" className="btn ghost danger" onClick={() => void forget()}>
            Remove key
          </button>
        )}
      </div>
    </form>
  );
}

function Chat({ onSettings }: { onSettings: () => void }) {
  const { provider, model, share } = useAssistantStore();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [showShared, setShowShared] = useState(false);
  const abort = useRef<AbortController | null>(null);
  const end = useRef<HTMLDivElement>(null);

  const ask = async (question: string) => {
    const q = question.trim();
    if (!q || busy) return;
    const next: ChatMessage[] = [...messages, { role: 'user', text: q }];
    setMessages(next);
    setText('');
    setError('');
    setBusy(true);
    abort.current = new AbortController();
    try {
      const apiKey = await loadApiKey();
      if (!apiKey) throw new Error('Your key could not be read. Add it again in settings.');
      const reply = await sendChat(
        {
          provider,
          model,
          apiKey,
          system: `${SYSTEM_PROMPT}\n\nPlanner summary:\n${buildContext(share)}`,
          messages: next.slice(-12),
        },
        abort.current.signal,
      );
      setMessages([...next, { role: 'assistant', text: reply }]);
    } catch (e) {
      if ((e as Error).name !== 'AbortError') setError((e as Error).message);
    } finally {
      setBusy(false);
      requestAnimationFrame(() => end.current?.scrollIntoView?.({ behavior: 'smooth' }));
    }
  };

  return (
    <div className="chat">
      <div className="chat-bar">
        <span>
          {PROVIDERS[provider].name} · {model}
        </span>
        <button type="button" className="link-btn" onClick={() => setShowShared(!showShared)}>
          {showShared ? 'Hide' : 'See'} what’s shared
        </button>
        <button type="button" className="link-btn" onClick={onSettings}>
          Settings
        </button>
      </div>
      {showShared && <pre className="chat-shared">{buildContext(share)}</pre>}

      {messages.length === 0 && (
        <div className="chat-starters">
          {STARTERS.map((s) => (
            <button key={s} type="button" className="chip" onClick={() => void ask(s)}>
              {s}
            </button>
          ))}
        </div>
      )}

      <div className="chat-log" aria-live="polite">
        {messages.map((m, i) => (
          <div key={i} className={`bubble ${m.role}`}>
            {m.text}
          </div>
        ))}
        {busy && <div className="bubble assistant typing">Thinking…</div>}
        {error && (
          <p role="alert" className="form-error">
            {error}
          </p>
        )}
        <div ref={end} />
      </div>

      <form
        className="chat-input"
        onSubmit={(e) => {
          e.preventDefault();
          void ask(text);
        }}
      >
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Ask about your day, week or goals"
          aria-label="Message"
          maxLength={2000}
        />
        {busy ? (
          <button type="button" className="btn ghost" onClick={() => abort.current?.abort()}>
            Stop
          </button>
        ) : (
          <button type="submit" className="btn" aria-label="Send" disabled={!text.trim()}>
            <Send size={18} aria-hidden />
          </button>
        )}
      </form>
      <p className="settings-note chat-note">
        Chats are not saved. AI can be wrong, so check before you act.
      </p>
    </div>
  );
}
