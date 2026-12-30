import { describe, expect, it } from 'vitest';
import { open, seal } from './syncCrypto';

describe('sync encryption', () => {
  it('opens with the right passphrase only', async () => {
    const box = await seal('{"hello":"world"}', 'correct horse', 1000);
    expect(box.data).not.toContain('hello');
    expect(await open(box, 'correct horse')).toBe('{"hello":"world"}');
    await expect(open(box, 'wrong horse')).rejects.toThrow();
  });

  it('handles large data', async () => {
    const big = 'x'.repeat(300_000);
    expect(await open(await seal(big, 'passphrase', 1000), 'passphrase')).toBe(big);
  });
});
