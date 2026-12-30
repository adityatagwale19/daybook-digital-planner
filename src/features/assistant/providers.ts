export type ProviderId = 'anthropic' | 'openai' | 'gemini';

export interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

/** Model names change often, so defaults use each provider's current alias and can be edited. */
export const PROVIDERS: Record<
  ProviderId,
  { name: string; model: string; keyHelp: string; keyUrl: string }
> = {
  anthropic: {
    name: 'Claude (Anthropic)',
    model: 'claude-haiku-5-5',
    keyHelp: 'Starts with sk-ant-',
    keyUrl: 'https://console.anthropic.com/settings/keys',
  },
  openai: {
    name: 'OpenAI',
    model: 'chat-latest',
    keyHelp: 'Starts with sk-',
    keyUrl: 'https://platform.openai.com/api-keys',
  },
  gemini: {
    name: 'Google Gemini',
    model: 'gemini-flash-latest',
    keyHelp: 'From Google AI Studio',
    keyUrl: 'https://aistudio.google.com/apikey',
  },
};

export interface ChatRequest {
  provider: ProviderId;
  model: string;
  apiKey: string;
  system: string;
  messages: ChatMessage[];
}

/** Builds the HTTP request for each provider. Kept separate so it can be tested without the network. */
export function buildRequest({ provider, model, apiKey, system, messages }: ChatRequest): {
  url: string;
  init: RequestInit;
} {
  if (provider === 'anthropic') {
    return {
      url: 'https://api.anthropic.com/v1/messages',
      init: {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true',
        },
        body: JSON.stringify({
          model,
          max_tokens: 1024,
          system,
          messages: messages.map((m) => ({ role: m.role, content: m.text })),
        }),
      },
    };
  }
  if (provider === 'openai') {
    return {
      url: 'https://api.openai.com/v1/chat/completions',
      init: {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${apiKey}` },
        body: JSON.stringify({
          model,
          messages: [
            { role: 'system', content: system },
            ...messages.map((m) => ({ role: m.role, content: m.text })),
          ],
        }),
      },
    };
  }
  return {
    url: `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
    init: {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: messages.map((m) => ({
          role: m.role === 'user' ? 'user' : 'model',
          parts: [{ text: m.text }],
        })),
      }),
    },
  };
}

/** Pulls the reply text out of each provider's response. */
export function readReply(provider: ProviderId, json: unknown): string {
  const j = json as Record<string, unknown>;
  try {
    if (provider === 'anthropic') {
      const content = j.content as { type: string; text?: string }[];
      return content
        .filter((c) => c.type === 'text')
        .map((c) => c.text)
        .join('\n');
    }
    if (provider === 'openai')
      return (j.choices as { message: { content: string } }[])[0].message.content;
    const parts = (j.candidates as { content: { parts: { text?: string }[] } }[])[0].content.parts;
    return parts.map((p) => p.text ?? '').join('');
  } catch {
    return '';
  }
}

export async function sendChat(req: ChatRequest, signal?: AbortSignal): Promise<string> {
  const { url, init } = buildRequest(req);
  const res = await fetch(url, { ...init, signal });
  const json: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    const err = json as { error?: { message?: string } } | null;
    throw new Error(err?.error?.message ?? `The AI service answered with error ${res.status}.`);
  }
  const text = readReply(req.provider, json);
  if (!text) throw new Error('The AI sent an empty answer. Try again.');
  return text;
}
