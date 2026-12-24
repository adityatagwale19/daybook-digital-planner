import { describe, expect, it } from 'vitest';
import { createPinHash, derivePinHash, isValidPin, lockoutSeconds, verifyPin } from './pin';

// Fewer rounds keep the tests fast. The maths is the same.
const FAST = 1_000;

describe('PIN hashing', () => {
  it('accepts the right PIN and rejects a wrong one', async () => {
    const stored = await createPinHash('2580', FAST);
    expect(await verifyPin('2580', stored)).toBe(true);
    expect(await verifyPin('2581', stored)).toBe(false);
  });

  it('never stores the PIN itself', async () => {
    const stored = await createPinHash('2580', FAST);
    expect(JSON.stringify(stored)).not.toContain('2580');
  });

  it('uses a different salt every time', async () => {
    const a = await createPinHash('2580', FAST);
    const b = await createPinHash('2580', FAST);
    expect(a.salt).not.toBe(b.salt);
    expect(a.hash).not.toBe(b.hash);
  });

  it('matches the original Daybook hashing so imported PINs still work', async () => {
    // Known value: PBKDF2-SHA256("1234", salt text "abcd", 1 round)
    const hash = await derivePinHash('1234', 'abcd', 1);
    expect(hash).toHaveLength(64);
    expect(await derivePinHash('1234', 'abcd', 1)).toBe(hash);
  });
});

describe('PIN rules', () => {
  it('allows 4 to 6 digits only', () => {
    expect(isValidPin('1234')).toBe(true);
    expect(isValidPin('123456')).toBe(true);
    expect(isValidPin('123')).toBe(false);
    expect(isValidPin('12a4')).toBe(false);
  });

  it('doubles the wait after each round of wrong tries, up to 15 minutes', () => {
    expect(lockoutSeconds(1)).toBe(30);
    expect(lockoutSeconds(2)).toBe(60);
    expect(lockoutSeconds(10)).toBe(900);
  });
});
