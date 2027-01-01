/*
 * Writing tools. The AI tools send only the text you paste, with an instruction, to your own
 * AI key. The quick tools work offline on this device.
 */

export type ToolId =
  | 'grammar'
  | 'shorter'
  | 'clearer'
  | 'formal'
  | 'friendly'
  | 'bullets'
  | 'summary'
  | 'reply'
  | 'linkedin'
  | 'translate';

export const TOOLS: { id: ToolId; label: string; instruction: string }[] = [
  {
    id: 'grammar',
    label: 'Fix grammar',
    instruction:
      'Fix spelling, grammar and punctuation. Keep the meaning, tone and language the same.',
  },
  {
    id: 'shorter',
    label: 'Make it shorter',
    instruction: 'Rewrite it about half as long. Keep every important point.',
  },
  {
    id: 'clearer',
    label: 'Make it clearer',
    instruction: 'Rewrite it in plain, clear words with short sentences. Keep the meaning.',
  },
  {
    id: 'formal',
    label: 'More formal',
    instruction: 'Rewrite it in a polite, professional tone suitable for work email.',
  },
  {
    id: 'friendly',
    label: 'More friendly',
    instruction: 'Rewrite it in a warm, friendly, casual tone.',
  },
  {
    id: 'bullets',
    label: 'Bullet points',
    instruction: 'Turn it into short, clear bullet points.',
  },
  { id: 'summary', label: 'Summarise', instruction: 'Summarise it in 2 or 3 sentences.' },
  {
    id: 'reply',
    label: 'Draft a reply',
    instruction:
      'This is a message I received. Write a short, polite reply I can send. Leave [blanks] for details you do not know.',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn post',
    instruction:
      'Turn it into a LinkedIn post: a strong first line, short paragraphs, no hashtag spam (3 at most), and no made-up facts.',
  },
  { id: 'translate', label: 'Translate', instruction: '' },
];

export const LANGUAGES = [
  'English',
  'Hindi',
  'Marathi',
  'Gujarati',
  'Tamil',
  'Telugu',
  'Kannada',
  'Bengali',
];

export const WRITING_SYSTEM =
  'You are a careful writing helper. Reply with only the rewritten text, no introduction, no notes, no quotation marks around it.';

/** The message sent to the AI for a tool. */
export function toolPrompt(tool: ToolId, text: string, language = 'Hindi') {
  const t = TOOLS.find((x) => x.id === tool)!;
  const instruction =
    tool === 'translate'
      ? `Translate it into ${language}. Keep names, numbers and the tone. Use the ${language} script.`
      : t.instruction;
  return `${instruction}\n\nText:\n"""\n${text.trim()}\n"""`;
}

/** Counts and reading time, worked out on the device. */
export function textStats(text: string) {
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const sentences = text.split(/[.!?।]+(?:\s|$)/).filter((s) => s.trim()).length;
  const long = text
    .split(/(?<=[.!?।])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.split(/\s+/).length > 25);
  return {
    words,
    characters: text.length,
    sentences,
    minutes: Math.max(words ? 1 : 0, Math.round(words / 200)),
    longSentences: long,
  };
}

export const QUICK = {
  tidy: (t: string) =>
    t
      .replace(/[ \t]+/g, ' ')
      .replace(/ *\n */g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .replace(/ ([,.!?;:])/g, '$1')
      .trim(),
  sentence: (t: string) =>
    t
      .toLowerCase()
      .replace(/(^\s*\p{L}|[.!?]\s+\p{L})/gu, (m) => m.toUpperCase())
      .replace(/\bi\b/g, 'I'),
  title: (t: string) =>
    t
      .toLowerCase()
      .replace(/\b(\p{L})(\p{L}*)/gu, (_, a: string, b: string, i: number) =>
        i > 0 && /^(a|an|the|and|or|of|in|on|to|for|at|by)$/.test(a + b)
          ? a + b
          : a.toUpperCase() + b,
      ),
  upper: (t: string) => t.toUpperCase(),
  lower: (t: string) => t.toLowerCase(),
};
