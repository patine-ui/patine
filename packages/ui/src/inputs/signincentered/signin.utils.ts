import type { SignInAnswer, SignInPerson, SignInProblem, SignInRefusal, SignInWork } from './signin.types';

/** Enough of an address to send to. Only the mail itself can tell whether it is right. */
export const isEmail = (text: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(text.trim());

/** "0:24" */
export const clockText = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

export const secondsUntil = (time: number, now = Date.now()) => Math.max(0, Math.ceil((time - now) / 1000));

const isRefusal = (answer: SignInAnswer): answer is SignInRefusal => Boolean(answer && 'refused' in answer);

/** An answer, read: who is in, what went wrong, or neither when the person closed it themselves. */
export const readAnswer = (
  answer: SignInAnswer,
  work: SignInWork
): { person?: SignInPerson; problem?: SignInProblem; cancelled?: boolean } => {
  if (!isRefusal(answer)) return { person: answer };
  const { refused, ...rest } = answer;
  if (refused === 'cancelled') return { cancelled: true };
  return {
    problem: {
      ...rest,
      why: refused,
      work,
    },
  };
};
