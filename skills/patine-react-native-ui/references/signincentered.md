<!-- Written by packages/mcp/scripts/skill.js. Do not edit. -->

# patine-ui/signincentered

**SignInCentered**
```ts
onEmail: (email: string, signal: AbortSignal) => SignInAnswered
onCode: (email: string, code: string, signal: AbortSignal) => SignInAnswered
onSignedIn?: (person?: SignInPerson) => void
providers?: readonly SignInProvider[]
brand?: ReactNode
title?: string
description?: string
footer?: ReactNode
labels?: Partial<SignInLabels>
codeLength?: number
onProvider?: (provider: SignInProvider, signal: AbortSignal) => SignInAnswered
defaultEmail?: string
resendAfter?: number
```

Functions
```ts
useEmailField: ({ step, code }: Pick<SignInState, "code" | "step">) => { focused: boolean; stays: boolean; onFocus: () => void; onBlur: () => void; }
useSecondsLeft: (until: number) => number
useSignIn: (options: SignInOptions) => SignInState
useSignInCode: (options: SignInCodeOptions) => SignInCodeState
clockText: (seconds: number) => string
isEmail: (text: string) => boolean
```

Types
```ts
type SignInAnswered = Promise<SignInAnswer> | Promise<void>;
type SignInAnswer = SignInPerson | SignInRefusal | undefined;
interface SignInPerson { name?: string; image?: string }
interface SignInRefusal { refused: 'code' | 'expired' | 'locked' | 'offline' | 'cancelled' | 'other'; message?: string; left?: number; until?: number }
type SignInProvider = 'apple' | 'google' | 'passkey';
interface SignInState extends Omit<SignInCodeState, 'ask' | 'begin' | 'fail' | 'forgive'> { step: SignInStep; email: string; person?: SignInPerson; changeEmail: (email: string) => void; sendEmail: () => void; enter: (provider: SignInProvider) => void; back: () => void }
interface SignInCodeState extends SignInAsk { code: string; codeLength: number; progress: number; resendAt: number; lockedUntil: number; changeCode: (code: string) => void; check: (code: string) => void; resend: () => void; begin: () => void }
interface SignInAsk { busy: SignInWork | null; problem: SignInProblem | null; ask: (work: SignInWork, call: (signal: AbortSignal) => SignInAnswered, yes: (person?: SignInPerson) => void) => void; stop: () => void; retry: () => void; fail: (problem: SignInProblem) => void; forgive: () => void }
type SignInWork = 'email' | 'code' | 'again' | 'link' | SignInProvider;
interface SignInProblem extends Omit<SignInRefusal, 'refused'> { why: Exclude<SignInRefusal['refused'], 'cancelled'> | 'email'; work: SignInWork }
type SignInStep = 'email' | 'code' | 'in';
interface SignInOptions extends SignInHeard, Pick<SignInCodeOptions, 'codeLength' | 'resendAfter'> { onEmail: (email: string, signal: AbortSignal) => SignInAnswered; onCode: (email: string, code: string, signal: AbortSignal) => SignInAnswered; onProvider?: (provider: SignInProvider, signal: AbortSignal) => SignInAnswered; defaultEmail?: string }
interface SignInHeard { onProblem?: (problem: SignInProblem) => void; onSent?: (again: boolean) => void; onIn?: (person?: SignInPerson) => void }
interface SignInCodeOptions extends SignInHeard { onCode: (code: string, signal: AbortSignal) => SignInAnswered; onResend: (signal: AbortSignal) => SignInAnswered; codeLength?: number; resendAfter?: number }
```
