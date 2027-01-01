import { describe, expect, it } from 'vitest';
import { QUICK, textStats, toolPrompt } from './writing';

describe('writing tools', () => {
  it('builds prompts with only the pasted text', () => {
    const p = toolPrompt('translate', '  Hello team  ', 'Marathi');
    expect(p).toContain('Translate it into Marathi');
    expect(p).toContain('"""\nHello team\n"""');
    expect(toolPrompt('grammar', 'x')).toContain('Fix spelling');
  });

  it('counts words and flags long sentences', () => {
    const long = Array(30).fill('word').join(' ') + '.';
    const s = textStats(`Short one. ${long}`);
    expect(s.words).toBe(32);
    expect(s.sentences).toBe(2);
    expect(s.longSentences).toHaveLength(1);
  });

  it('tidies and changes case', () => {
    expect(QUICK.tidy('Hello  ,  world !\n\n\n\nBye')).toBe('Hello, world!\n\nBye');
    expect(QUICK.sentence('HELLO THERE. i am here')).toBe('Hello there. I am here');
    expect(QUICK.title('the art of war')).toBe('The Art of War');
  });
});
