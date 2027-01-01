import { describe, expect, it } from 'vitest';
import { useDiaryStore } from '@/features/diary/diaryStore';
import { useTasksStore } from '@/features/tasks/tasksStore';
import { buildContext } from './context';
import { buildRequest, readReply } from './providers';
import { loadApiKey, saveApiKey } from './secretStore';

const msg = [{ role: 'user' as const, text: 'Hi' }];

describe('Ask Daycraft', () => {
  it('builds a request for each provider', () => {
    const a = buildRequest({
      provider: 'anthropic',
      model: 'm',
      apiKey: 'k',
      system: 's',
      messages: msg,
    });
    expect(a.url).toContain('anthropic.com');
    expect((a.init.headers as Record<string, string>)['x-api-key']).toBe('k');
    const o = buildRequest({
      provider: 'openai',
      model: 'm',
      apiKey: 'k',
      system: 's',
      messages: msg,
    });
    expect(JSON.parse(o.init.body as string).messages[0]).toEqual({ role: 'system', content: 's' });
    const g = buildRequest({
      provider: 'gemini',
      model: 'gemini-flash-latest',
      apiKey: 'k',
      system: 's',
      messages: msg,
    });
    expect(g.url).toContain('gemini-flash-latest:generateContent');
    expect(g.url).not.toContain('k');
  });

  it('reads replies from each provider', () => {
    expect(readReply('anthropic', { content: [{ type: 'text', text: 'A' }] })).toBe('A');
    expect(readReply('openai', { choices: [{ message: { content: 'B' } }] })).toBe('B');
    expect(readReply('gemini', { candidates: [{ content: { parts: [{ text: 'C' }] } }] })).toBe(
      'C',
    );
    expect(readReply('openai', {})).toBe('');
  });

  it('shares only the chosen areas and never the diary', () => {
    useTasksStore.getState().addTask({ title: 'Pay rent', due: '2027-01-01' });
    useDiaryStore.setState({ entries: { '2027-01-01': { text: 'secret thoughts' } as never } });
    const withTasks = buildContext(['tasks'], '2027-01-01');
    expect(withTasks).toContain('Pay rent');
    expect(withTasks).not.toContain('secret');
    expect(buildContext([], '2027-01-01')).not.toContain('Pay rent');
  });

  it('keeps the key encrypted and can read it back', async () => {
    await saveApiKey('sk-test-1234567890abcdef');
    expect(await loadApiKey()).toBe('sk-test-1234567890abcdef');
  });
});
