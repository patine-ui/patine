import { MAX_FONT_SCALE } from '@/core/a11y/a11y.constants';
import type { SignInLabels } from '@/core/theme/labels.types';
import { HEAD_ROOM, SIGN_IN_LOOK } from './signin.constants';
import type {
  SignInAnswer,
  SignInHead,
  SignInMoment,
  SignInPerson,
  SignInProblem,
  SignInProvider,
  SignInRefusal,
  SignInState,
  SignInWork,
} from './signin.types';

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

export const isProvider = (work?: SignInWork | null): work is SignInProvider => work === 'apple' || work === 'google' || work === 'passkey';

/** What a problem says: a title of its own, or a warning in the line under the one that is there. */
export const problemHead = ({ why, work, message }: SignInProblem, labels: SignInLabels): Partial<SignInHead> => {
  if (why === 'offline')
    return {
      title: labels.offlineTitle,
      line: message ?? (work === 'email' ? labels.offlineEmail : work === 'code' ? labels.offlineCode : labels.offlineOther),
    };
  if (why === 'locked')
    return {
      title: labels.lockedTitle,
      line: message ?? labels.lockedLine,
    };
  if (why === 'expired')
    return {
      title: labels.expiredTitle,
      line: message ?? labels.expiredLine,
    };
  if (why === 'code')
    return {
      title: labels.wrongTitle,
      line: message ?? labels.wrongLine,
    };
  return {
    line: message ?? (why === 'email' ? labels.emailInvalid : isProvider(work) ? labels.refused[work] : labels.failed),
    warns: true,
  };
};

type Told = Pick<SignInState, 'step' | 'problem' | 'lockedUntil' | 'email' | 'codeLength' | 'person'>;

/** What is said over the box at each step. */
export const headOf = ({ step, problem, lockedUntil, email, codeLength, person }: Told, labels: SignInLabels): SignInHead => {
  if (step === 'in')
    return {
      title: person?.name ? labels.welcome.replace('{name}', () => person.name ?? '') : labels.welcomeBack,
      line: labels.opening,
    };
  const base =
    step === 'code'
      ? {
          title: labels.codeTitle,
          line: labels.codeSent.replace('{count}', String(codeLength)).replace('{email}', () => email),
        }
      : {
          title: labels.title,
          line: labels.line,
        };
  if (problem)
    return {
      ...base,
      ...problemHead(problem, labels),
    };
  if (lockedUntil)
    return {
      title: labels.lockedTitle,
      line: labels.lockedLine,
    };
  return base;
};

export const momentOf = ({ step, lockedUntil }: Pick<SignInState, 'step' | 'lockedUntil'>): SignInMoment =>
  step === 'code' && lockedUntil ? 'locked' : step;

/** Whether what is in the box is what went wrong. A provider that said no leaves the email as it was. */
export const isWrong = ({ problem, lockedUntil }: Pick<SignInState, 'problem' | 'lockedUntil'>) =>
  lockedUntil > 0 || Boolean(problem && problem.why !== 'offline' && !isProvider(problem.work));

/** How far round the box the line is. The email is the first of its steps, and each character of the code one more. */
export const lineOf = (state: Told & Pick<SignInState, 'progress'>) => {
  const { step, problem, email, codeLength, progress } = state;
  if (step === 'in' || isWrong(state)) return 1;
  if (problem?.why === 'offline') return 0;
  if (step === 'email') return isEmail(email) ? 1 / (codeLength + 1) : 0;
  return (1 + progress * codeLength) / (codeLength + 1);
};

/** The box's size at a step. It is as tall as larger text needs, and keeps its place whatever is in it. */
export const boxOf = (moment: SignInMoment, { width, wide, fontScale }: { width: number; wide: boolean; fontScale: number }) => {
  const { face, height, margin, radius, faceRadius, width: most } = SIGN_IN_LOOK;
  if (moment === 'in') {
    const side = wide ? face.wide : face.phone;
    return {
      width: side,
      height: side,
      radius: faceRadius,
    };
  }
  // The label and what is typed under it are 48 points of text.
  const grown = 48 * (Math.min(MAX_FONT_SCALE, Math.max(1, fontScale)) - 1);
  return {
    width: Math.max(0, Math.min(most, width - 2 * margin)),
    height: (moment === 'email' && !wide ? height.stacked : height.row) + grown,
    radius,
  };
};

export const headRoom = (height: number, wide: boolean) => {
  const { share, least, most } = wide ? HEAD_ROOM.wide : HEAD_ROOM.phone;
  return Math.round(Math.min(most, Math.max(least, height * share)));
};
