import { clockText, isEmail, readAnswer, secondsUntil } from './signin.utils';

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
