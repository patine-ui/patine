import { AccessibilityInfo, Platform } from 'react-native';

import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { SignInCentered } from './SignInCentered';
import { IN_MS, WRONG_MS } from './signin.constants';
import type { SignInAnswer, SignInCenteredProps } from './signin.types';

const EMAIL = 'ana@example.com';
const yes = () => Promise.resolve(undefined);
const pass = async (ms: number) => act(async () => jest.advanceTimersByTimeAsync(ms));
const show = async (props: Partial<SignInCenteredProps> = {}) =>
  render(<SignInCentered title="Sign in to Kite" onEmail={yes} onCode={yes} {...props} />);
const type = async (label: string, text: string) => fireEvent.changeText(screen.getByLabelText(label), text);
const press = async (name: string) => act(async () => fireEvent.press(screen.getByRole('button', { name })));
const toCode = async () => {
  await type('Email', ` ${EMAIL} `);
  await press('Continue');
};

describe('SignInCentered', () => {
  const said = jest.spyOn(AccessibilityInfo, 'announceForAccessibilityWithOptions').mockImplementation(() => undefined);
  beforeEach(() => {
    jest.useFakeTimers({ now: new Date('2027-01-05T10:00:00Z') });
    said.mockClear();
  });
  afterEach(() => jest.useRealTimers());

  it('takes an email, then the code, and hands over who it is once the line has closed', async () => {
    const onEmail = jest.fn(yes);
    const onCode = jest.fn(() => Promise.resolve<SignInAnswer>({ name: 'Ana' }));
    const onSignedIn = jest.fn();
    await show({ onEmail, onCode, onSignedIn });
    await toCode();
    expect(onEmail).toHaveBeenCalledWith(EMAIL, expect.anything());
    expect(screen.getByRole('heading', { name: 'Check your email' })).toBeTruthy();
    expect(screen.getByText(`We sent a 6-digit code to ${EMAIL}`)).toBeTruthy();
    await type('Verification code', '481902');
    expect(onCode).toHaveBeenCalledWith(EMAIL, '481902', expect.anything());
    expect(screen.getByRole('heading', { name: 'Welcome back, Ana' })).toBeTruthy();
    expect(onSignedIn).not.toHaveBeenCalled();
    await pass(IN_MS);
    expect(onSignedIn).toHaveBeenCalledWith({ name: 'Ana' });
  });

  it('keeps the email field on Android, unseen, until the first digit: the keyboard would close with it', async () => {
    const os = jest.replaceProperty(Platform, 'OS', 'android');
    const there = () => screen.queryByLabelText('Email', { includeHiddenElements: true });
    await show();
    await fireEvent(screen.getByLabelText('Email'), 'focus');
    await toCode();
    expect(there()).toBeTruthy();
    expect(screen.queryByLabelText('Email')).toBeNull();
    await type('Verification code', '4');
    expect(there()).toBeNull();
    os.restore();
  });

  it('says once what is wrong with an address, and sends nothing', async () => {
    const onEmail = jest.fn(yes);
    await show({ onEmail });
    await type('Email', 'ana');
    await press('Continue');
    const wrong = 'Enter an email address, such as ana@example.com';
    expect(screen.getByText(wrong)).toBeTruthy();
    expect(screen.getByLabelText('Email').props.accessibilityHint).toBe(wrong);
    expect(said.mock.calls).toEqual([[wrong, { queue: false }]]);
    expect(onEmail).not.toHaveBeenCalled();
  });

  it('says a wrong code once and empties it, and keeps the field for the next', async () => {
    await show({ onCode: () => Promise.resolve<SignInAnswer>({ refused: 'code' }) });
    await toCode();
    said.mockClear();
    await type('Verification code', '111111');
    await pass(WRONG_MS);
    expect(screen.getByRole('heading', { name: 'Not that code' })).toBeTruthy();
    expect(screen.getByLabelText('Verification code').props).toMatchObject({ value: '', editable: true });
    expect(said).toHaveBeenCalledTimes(1);
  });

  it('shows the time while it is locked, and says once that it opened', async () => {
    const until = Date.now() + 45_000;
    await show({ onCode: () => Promise.resolve<SignInAnswer>({ refused: 'locked', until }) });
    await toCode();
    said.mockClear();
    await type('Verification code', '111111');
    expect(screen.getByRole('timer', { name: 'Try again in 0:45' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Send a new code' })).toBeNull();
    await pass(46_000);
    expect(screen.queryByRole('timer')).toBeNull();
    expect(said.mock.calls.map(([words]) => words)).toEqual([expect.stringMatching(/^Too many tries/), 'You can try again now']);
  });

  it('keeps the email while nobody is there, and sends it again', async () => {
    const onEmail = jest.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValue(undefined);
    await show({ onEmail });
    await toCode();
    expect(screen.getByRole('heading', { name: 'You’re offline' })).toBeTruthy();
    expect(screen.getByLabelText('Email').props.value).toBe(` ${EMAIL} `);
    await press('Try again');
    expect(screen.getByRole('heading', { name: 'Check your email' })).toBeTruthy();
  });

  it('asks a provider, lets the person call it off or take another, and says when it refused', async () => {
    const answers: ((answer: SignInAnswer) => void)[] = [];
    const onProvider = jest.fn(() => new Promise<SignInAnswer>((resolve) => answers.push(resolve)));
    await show({ onProvider });
    await press('Continue with Apple');
    await press('Cancel');
    expect(screen.queryByRole('button', { name: 'Cancel' })).toBeNull();
    await press('Continue with Google');
    await press('Continue with Apple');
    // Google was called off by Apple, so its answer is not heard.
    await act(async () => answers[1]?.({ name: 'Ana' }));
    await act(async () => answers[2]?.({ refused: 'other' }));
    expect(screen.getByText('Apple didn’t let you in. Try again, or use your email.')).toBeTruthy();
  });

  it('leaves the other ways in out without an onProvider, and goes back with the email kept', async () => {
    await show();
    expect(screen.queryByText('or')).toBeNull();
    await toCode();
    await press('Use another email');
    expect(screen.getByLabelText('Email').props.value).toBe(EMAIL);
  });
});
