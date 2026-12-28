import { useCallback, useRef, useState } from 'react';

import type {
  SignInAnswer,
  SignInOptions,
  SignInPerson,
  SignInProvider,
  SignInState,
  SignInStep,
} from '@/inputs/signincentered/signin.types';
import { isEmail } from '@/inputs/signincentered/signin.utils';
import { useSignInCode } from './useSignInCode';

/**
 * Signing in, without a look: an email, the code sent to it, or a provider; what is waited for and what went wrong. Your callbacks do
 * the signing in, and each can be called off, refused or fail.
 */
export const useSignIn = (options: SignInOptions): SignInState => {
  const app = useRef(options);
  app.current = options;
  const [step, setStep] = useState<SignInStep>('email');
  const [email, setEmail] = useState(options.defaultEmail ?? '');
  // The return key may come before the last letter is drawn, so what is sent is what was typed.
  const typed = useRef(email);
  const [person, setPerson] = useState<SignInPerson>();
  const arrive = useCallback((who?: SignInPerson) => {
    setPerson(who);
    setStep('in');
    app.current.onIn?.(who);
  }, []);
  const { ask, fail, forgive, begin, ...state } = useSignInCode({
    codeLength: options.codeLength,
    resendAfter: options.resendAfter,
    onCode: (code, signal) => options.onCode(email, code, signal),
    onResend: (signal) => options.onEmail(email, signal),
    onProblem: options.onProblem,
    onSent: options.onSent,
    onIn: arrive,
  });
  const { stop } = state;
  // As with the code: the field stays one, and takes no other while this one is sent.
  const sending = state.busy === 'email';
  return {
    ...state,
    step,
    email,
    person,
    changeEmail: useCallback(
      (to: string) => {
        if (sending) return;
        typed.current = to;
        setEmail(to);
        forgive();
      },
      [sending, forgive]
    ),
    sendEmail: useCallback(() => {
      if (sending) return;
      const to = typed.current.trim();
      if (!isEmail(to)) {
        fail({ why: 'email', work: 'email' });
        return;
      }
      ask(
        'email',
        (signal) => app.current.onEmail(to, signal),
        () => {
          typed.current = to;
          setEmail(to);
          begin();
          setStep('code');
          app.current.onSent?.(false);
        }
      );
    }, [sending, ask, fail, begin]),
    enter: useCallback(
      (provider: SignInProvider) =>
        ask(
          provider,
          (signal) => app.current.onProvider?.(provider, signal) ?? Promise.resolve<SignInAnswer>({ refused: 'cancelled' }),
          arrive
        ),
      [ask, arrive]
    ),
    back: useCallback(() => {
      stop();
      forgive();
      begin();
      setStep('email');
    }, [stop, forgive, begin]),
  };
};
