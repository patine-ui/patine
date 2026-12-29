import { Platform } from 'react-native';

import { act, renderHook } from '@testing-library/react-native';

import { useEmailField } from './hooks/useEmailField';
import { useSignIn } from './hooks/useSignIn';
import { useSignInCode } from './hooks/useSignInCode';
import { LOCKED_MS, WRONG_MS } from './signin.constants';
import type { SignInAnswer, SignInCodeOptions, SignInOptions, SignInRefusal, SignInStep } from './signin.types';

const yes = () => Promise.resolve(undefined);
const no = (refusal: SignInRefusal) => () => Promise.resolve<SignInAnswer>(refusal);
const pass = async (ms: number) => act(async () => jest.advanceTimersByTimeAsync(ms));

describe('useSignInCode', () => {
  beforeEach(() => jest.useFakeTimers({ now: new Date('2027-01-05T10:00:00Z') }));
  afterEach(() => jest.useRealTimers());
  const use = async (options: Partial<SignInCodeOptions>) =>
    renderHook((props: Partial<SignInCodeOptions>) => useSignInCode({ onCode: yes, onResend: yes, ...options, ...props }), {
      initialProps: {},
    });

  it('empties a wrong code once it has been seen, and keeps what went wrong until the next digit', async () => {
    const { result } = await use({ onCode: no({ refused: 'code', left: 2 }) });
    await act(async () => {
      result.current.changeCode('111111');
      result.current.check('111111');
    });
    expect(result.current.problem).toMatchObject({ why: 'code', left: 2 });
    expect(result.current.code).toBe('111111');
    await pass(WRONG_MS);
    expect(result.current.code).toBe('');
    expect(result.current.problem?.why).toBe('code');
    await act(async () => result.current.changeCode('2'));
    expect(result.current.problem).toBeNull();
  });

  it('keeps the code while it could not be reached, and tries again with what the app gives now', async () => {
    const { result, rerender } = await use({ onCode: () => Promise.reject<undefined>(new Error('offline')) });
    await act(async () => {
      result.current.changeCode('123456');
      result.current.check('123456');
    });
    await pass(WRONG_MS);
    expect(result.current).toMatchObject({ code: '123456', problem: { why: 'offline' } });
    const onCode = jest.fn(yes);
    const onIn = jest.fn();
    await rerender({ onCode, onIn });
    await act(async () => result.current.retry());
    expect(onCode).toHaveBeenCalledWith('123456', expect.anything());
    expect(onIn).toHaveBeenCalledTimes(1);
    expect(result.current.code).toBe('');
  });

  it('takes no other code while one is checked, though the field stays open for the keyboard', async () => {
    const onCode = jest.fn(() => new Promise<undefined>(() => undefined));
    const { result } = await use({ onCode });
    await act(async () => {
      result.current.changeCode('111111');
      result.current.check('111111');
    });
    await act(async () => {
      result.current.changeCode('222222');
      result.current.check('222222');
    });
    expect(result.current.code).toBe('111111');
    expect(onCode).toHaveBeenCalledTimes(1);
  });

  it('stays locked until its time, whatever else is asked for, and then opens empty', async () => {
    const { result } = await use({ onCode: no({ refused: 'locked' }) });
    await act(async () => {
      result.current.changeCode('111111');
      result.current.check('111111');
    });
    expect(result.current.lockedUntil).toBe(Date.now() + LOCKED_MS);
    await act(async () => result.current.ask('passkey', no({ refused: 'cancelled' }), jest.fn()));
    expect(result.current.problem).toBeNull();
    expect(result.current.lockedUntil).toBeGreaterThan(0);
    await pass(LOCKED_MS);
    expect(result.current).toMatchObject({ lockedUntil: 0, code: '', problem: null });
  });

  it('starts the clock again with another code', async () => {
    const onSent = jest.fn();
    const { result } = await use({ onSent, resendAfter: 10 });
    await pass(10_000);
    expect(result.current.resendAt).toBeLessThanOrEqual(Date.now());
    await act(async () => result.current.resend());
    expect(result.current.resendAt).toBe(Date.now() + 10_000);
    expect(onSent).toHaveBeenCalledWith(true);
  });
});

describe('useSignIn', () => {
  const use = async (options: Partial<SignInOptions>) => renderHook(() => useSignIn({ onEmail: yes, onCode: yes, ...options }));

  it('goes from an email to its code to in', async () => {
    const onEmail = jest.fn(yes);
    const onCode = jest.fn(async (): Promise<SignInAnswer> => ({ name: 'Ana' }));
    const { result } = await use({ onEmail, onCode });
    await act(async () => result.current.sendEmail());
    expect(result.current.problem?.why).toBe('email');
    expect(onEmail).not.toHaveBeenCalled();
    await act(async () => result.current.changeEmail(' ana@example.com '));
    await act(async () => result.current.sendEmail());
    expect(result.current).toMatchObject({ step: 'code', email: 'ana@example.com' });
    await act(async () => result.current.check('123456'));
    expect(onCode).toHaveBeenCalledWith('ana@example.com', '123456', expect.anything());
    expect(result.current).toMatchObject({ step: 'in', person: { name: 'Ana' } });
  });

  it('sends an email once, and keeps it as it was sent until the answer', async () => {
    const onEmail = jest.fn(() => new Promise<undefined>(() => undefined));
    const { result } = await use({ onEmail, defaultEmail: 'ana@example.com' });
    await act(async () => result.current.sendEmail());
    await act(async () => {
      result.current.sendEmail();
      result.current.changeEmail('someone@example.com');
    });
    expect(onEmail).toHaveBeenCalledTimes(1);
    expect(result.current).toMatchObject({ busy: 'email', email: 'ana@example.com' });
  });

  it('does not hear an answer to what was called off', async () => {
    let answer: (who: SignInAnswer) => void = () => undefined;
    let signal: AbortSignal | undefined;
    const { result } = await use({
      onProvider: (_, ends) => {
        signal = ends;
        return new Promise<SignInAnswer>((resolve) => {
          answer = resolve;
        });
      },
    });
    await act(async () => void result.current.enter('apple'));
    expect(result.current.busy).toBe('apple');
    await act(async () => result.current.stop());
    expect(signal?.aborted).toBe(true);
    await act(async () => answer({ name: 'Ana' }));
    expect(result.current).toMatchObject({ step: 'email', busy: null });
  });
});

it('sends the whole address when the return key comes before the last letter is drawn', async () => {
  const onEmail = jest.fn(() => Promise.resolve(undefined));
  const { result } = await renderHook(() => useSignIn({ onEmail, onCode: onEmail }));
  await act(async () => {
    result.current.changeEmail('ana@example.co');
    result.current.changeEmail('ana@example.com');
    result.current.sendEmail();
  });
  expect(onEmail).toHaveBeenCalledWith('ana@example.com', expect.anything());
  expect(result.current).toMatchObject({ step: 'code', email: 'ana@example.com' });
});

it('keeps the email drawn on Android until the first digit, as the keyboard closes with its field', async () => {
  const os = jest.replaceProperty(Platform, 'OS', 'android');
  const { result, rerender } = await renderHook((at: { step: SignInStep; code: string }) => useEmailField(at), {
    initialProps: { step: 'email', code: '' } as { step: SignInStep; code: string },
  });
  await act(async () => result.current.onFocus());
  expect(result.current).toMatchObject({ focused: true, stays: false });
  await rerender({ step: 'code', code: '' });
  expect(result.current).toMatchObject({ focused: false, stays: true });
  await rerender({ step: 'code', code: '1' });
  expect(result.current.stays).toBe(false);
  await rerender({ step: 'code', code: '' });
  expect(result.current.stays).toBe(false);
  os.restore();
});
