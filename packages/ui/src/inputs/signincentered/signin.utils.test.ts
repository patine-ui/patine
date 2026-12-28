import { boxOf, clockText, headRoom, isEmail, isWrong, lineOf, readAnswer, secondsUntil } from './signin.utils';

describe('sign in', () => {
  it('takes an address that could be one', () => {
    expect(isEmail(' ana@example.com ')).toBe(true);
    for (const text of ['', 'ana', 'ana@', 'ana@example', 'a b@example.com']) expect(isEmail(text)).toBe(false);
  });

  it('counts whole seconds down, and never below nothing', () => {
    expect(secondsUntil(5_001, 0)).toBe(6);
    expect(secondsUntil(0, 5_000)).toBe(0);
    expect(clockText(24)).toBe('0:24');
    expect(clockText(872)).toBe('14:32');
  });

  it('reads an answer', () => {
    expect(readAnswer(undefined, 'code')).toEqual({ person: undefined });
    expect(readAnswer({ name: 'Ana' }, 'code')).toEqual({ person: { name: 'Ana' } });
    expect(readAnswer({ refused: 'cancelled' }, 'apple')).toEqual({ cancelled: true });
    expect(readAnswer({ refused: 'code', left: 3 }, 'code')).toEqual({ problem: { why: 'code', work: 'code', left: 3 } });
  });
});

describe('the box', () => {
  const at = { step: 'code', problem: null, lockedUntil: 0, email: 'ana@example.com', codeLength: 6, progress: 0 } as const;

  it('runs its line in seven steps: the email, then each digit', () => {
    expect(lineOf({ ...at, step: 'email', email: 'ana' })).toBe(0);
    expect(lineOf({ ...at, step: 'email' })).toBeCloseTo(1 / 7);
    expect(lineOf({ ...at, progress: 4 / 6 })).toBeCloseTo(5 / 7);
    expect(lineOf({ ...at, progress: 1 })).toBeCloseTo(1);
    expect(lineOf({ ...at, step: 'in' })).toBe(1);
  });

  it('is wrong all round for the email and the code, not for a provider or a lost connection', () => {
    expect(lineOf({ ...at, problem: { why: 'code', work: 'code' } })).toBe(1);
    expect(lineOf({ ...at, problem: { why: 'offline', work: 'code' } })).toBe(0);
    expect(isWrong({ ...at, problem: { why: 'offline', work: 'code' } })).toBe(false);
    expect(isWrong({ ...at, problem: { why: 'other', work: 'apple' } })).toBe(false);
    expect(lineOf({ ...at, step: 'email', problem: { why: 'other', work: 'apple' } })).toBeCloseTo(1 / 7);
    expect(isWrong({ ...at, lockedUntil: 5 })).toBe(true);
  });

  it('fits a narrow phone, grows with larger text, and keeps its place on a short page', () => {
    expect(boxOf('email', { width: 320, wide: false, fontScale: 1 })).toEqual({ width: 272, height: 154, radius: 28 });
    expect(boxOf('code', { width: 1300, wide: true, fontScale: 1 })).toEqual({ width: 600, height: 88, radius: 28 });
    expect(boxOf('email', { width: 390, wide: false, fontScale: 3 }).height).toBeGreaterThan(154);
    expect(headRoom(600, false)).toBe(204);
  });
});
