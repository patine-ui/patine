import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

import type { SlotStyles, ThemableProps } from '@/core/core.types';
import type { SignInLabels } from '@/core/theme/labels.types';

export type SignInProvider = 'apple' | 'google' | 'passkey';

export interface SignInPerson {
  /** "Ana". Without it a greeting has no name */
  name?: string;
  image?: string;
}

export interface SignInRefusal {
  /**
   * `code` isn't the right one, `expired` was right once, `locked` is too many tries, `offline` could not be reached, `cancelled` says
   * nothing because the person closed it themselves, `other` shows your `message`
   */
  refused: 'code' | 'expired' | 'locked' | 'offline' | 'cancelled' | 'other';
  /** Shown in place of the component's own words */
  message?: string;
  /** Tries left, with `code` */
  left?: number;
  /** When it opens again, with `locked`: a time as `Date.now()` gives it. Default: a minute from now */
  until?: number;
}

/** Nothing or a person means yes. */
export type SignInAnswer = SignInPerson | SignInRefusal | undefined;
/** What your callbacks give back. A promise that rejects means it could not be reached */
export type SignInAnswered = Promise<SignInAnswer> | Promise<void>;

/** What is being waited for. `again` is another code, `link` a link in place of one */
export type SignInWork = 'email' | 'code' | 'again' | 'link' | SignInProvider;

/** What went wrong, and in what. */
export interface SignInProblem extends Omit<SignInRefusal, 'refused'> {
  why: Exclude<SignInRefusal['refused'], 'cancelled'> | 'email';
  work: SignInWork;
}

export type SignInStep = 'email' | 'code' | 'in';

/** Called as things happen, for the words and the feedback: the logic has none of its own. */
export interface SignInHeard {
  onProblem?: (problem: SignInProblem) => void;
  /** A code is on its way: the first, or another */
  onSent?: (again: boolean) => void;
  onIn?: (person?: SignInPerson) => void;
}

export interface SignInCodeOptions extends SignInHeard {
  /** Check the code */
  onCode: (code: string, signal: AbortSignal) => SignInAnswered;
  /** Send another code */
  onResend: (signal: AbortSignal) => SignInAnswered;
  /** Default 6 */
  codeLength?: number;
  /** Seconds until another code can be asked for. Default 30 */
  resendAfter?: number;
}

export interface SignInOptions extends SignInHeard, Pick<SignInCodeOptions, 'codeLength' | 'resendAfter'> {
  /** Send a code to this address. The signal ends when the person goes back or leaves */
  onEmail: (email: string, signal: AbortSignal) => SignInAnswered;
  /** Check the code. Answer with who it is, or `{ refused: 'code' }` */
  onCode: (email: string, code: string, signal: AbortSignal) => SignInAnswered;
  onProvider?: (provider: SignInProvider, signal: AbortSignal) => SignInAnswered;
  defaultEmail?: string;
}

/** Asks the app one thing at a time. */
export interface SignInAsk {
  busy: SignInWork | null;
  problem: SignInProblem | null;
  /** Calls `yes` unless it was refused, or called off before the answer came */
  ask: (work: SignInWork, call: (signal: AbortSignal) => SignInAnswered, yes: (person?: SignInPerson) => void) => void;
  /** Calls off what is waited for */
  stop: () => void;
  /** Asks the last thing again */
  retry: () => void;
  fail: (problem: SignInProblem) => void;
  /** The problem has been seen to */
  forgive: () => void;
}

export interface SignInCodeState extends SignInAsk {
  code: string;
  codeLength: number;
  /** How much of the code is in, 0 to 1 */
  progress: number;
  /** When another code can be asked for, as `Date.now()` gives it */
  resendAt: number;
  /** When tries open again after too many, as `Date.now()` gives it; 0 while they are open. Nothing else that is asked for ends it */
  lockedUntil: number;
  changeCode: (code: string) => void;
  check: (code: string) => void;
  resend: () => void;
  /** A first code was sent just now: starts its clock, and forgets the last one */
  begin: () => void;
}

export interface SignInState extends Omit<SignInCodeState, 'ask' | 'begin' | 'fail' | 'forgive'> {
  step: SignInStep;
  email: string;
  person?: SignInPerson;
  changeEmail: (email: string) => void;
  sendEmail: () => void;
  enter: (provider: SignInProvider) => void;
  /** Back to the email, which is kept */
  back: () => void;
}

/** What the box holds, and how the line round it goes */
export type SignInMoment = 'email' | 'code' | 'locked' | 'in';

/** What is said over the box. */
export interface SignInHead {
  title: string;
  line: string;
  /** The line says what went wrong, under a title that stays */
  warns?: boolean;
}

export type SignInSlot = 'title' | 'line' | 'box';

export interface SignInCenteredProps
  extends ThemableProps,
    Pick<SignInOptions, 'onEmail' | 'onCode' | 'onProvider' | 'defaultEmail' | 'codeLength' | 'resendAfter'> {
  /** They are in, and the line has closed round their face: open your app */
  onSignedIn?: (person?: SignInPerson) => void;
  /** The ways in besides the email, in order, once there is an `onProvider`. Default: Apple, Google and a passkey */
  providers?: readonly SignInProvider[];
  /** Your logo, at the top */
  brand?: ReactNode;
  /** The words of the first step: 'Sign in to Kite'. Default: 'Sign in' */
  title?: string;
  /** Under the title of the first step. Default: 'Your email first, then a code.' */
  description?: string;
  /** At the foot of the first step: the way to a new account, your terms */
  footer?: ReactNode;
  /** Any of its words; the rest are the provider's `labels.signIn` */
  labels?: Partial<SignInLabels>;
  /** The page. It fills what it stands in */
  style?: StyleProp<ViewStyle>;
  /** Per-part style overrides */
  styles?: SlotStyles<SignInSlot>;
  testID?: string;
}
