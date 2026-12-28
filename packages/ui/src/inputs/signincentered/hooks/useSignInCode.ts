import { useCallback, useEffect, useRef, useState } from 'react';

import { CODE_LENGTH, LOCKED_MS, RESEND_AFTER, WRONG_MS } from '@/inputs/signincentered/signin.constants';
import type { SignInCodeOptions, SignInCodeState } from '@/inputs/signincentered/signin.types';
import { useAsk } from './useAsk';

/**
 * A code that was sent to somebody: typed, checked once it is whole, emptied after a wrong one, sent again when its clock has run out,
 * and locked after too many tries. The code is kept no longer than it is typed.
 */
export const useSignInCode = (options: SignInCodeOptions): SignInCodeState => {
  const { codeLength = CODE_LENGTH, resendAfter = RESEND_AFTER } = options;
  // A try made again calls what the app gives now, not what it gave the first time.
  const app = useRef(options);
  app.current = options;
  const [code, setCode] = useState('');
  const [resendAt, setResendAt] = useState(() => Date.now() + resendAfter * 1000);
  const [lockedUntil, setLockedUntil] = useState(0);
  const asker = useAsk((problem) => {
    const until = problem.until ?? Date.now() + LOCKED_MS;
    if (problem.why === 'locked') setLockedUntil(until);
    app.current.onProblem?.(problem.why === 'locked' ? { ...problem, until } : problem);
  });
  const { ask, forgive, problem, busy } = asker;
  // The field stays one while its code is checked, so that a phone's keyboard does: it only takes no other.
  const checking = busy === 'code';

  useEffect(() => {
    // Offline the code is kept: it may well be the right one.
    if (problem?.work !== 'code' || problem.why === 'offline') return;
    const empty = setTimeout(() => setCode(''), WRONG_MS);
    return () => clearTimeout(empty);
  }, [problem]);
  useEffect(() => {
    if (!lockedUntil) return;
    const open = setTimeout(() => {
      setLockedUntil(0);
      setCode('');
      forgive();
    }, lockedUntil - Date.now());
    return () => clearTimeout(open);
  }, [lockedUntil, forgive]);

  const begin = useCallback(() => {
    setCode('');
    setLockedUntil(0);
    setResendAt(Date.now() + resendAfter * 1000);
  }, [resendAfter]);
  return {
    ...asker,
    code,
    codeLength,
    progress: checking ? 1 : code.length / codeLength,
    resendAt,
    lockedUntil,
    changeCode: useCallback(
      (typed: string) => {
        if (checking) return;
        setCode(typed);
        if (typed) forgive();
      },
      [checking, forgive]
    ),
    check: useCallback(
      (typed: string) => {
        if (checking) return;
        ask(
          'code',
          (signal) => app.current.onCode(typed, signal),
          (person) => {
            setCode('');
            app.current.onIn?.(person);
          }
        );
      },
      [ask, checking]
    ),
    resend: useCallback(() => {
      setCode('');
      ask(
        'again',
        (signal) => app.current.onResend(signal),
        () => {
          begin();
          app.current.onSent?.(true);
        }
      );
    }, [ask, begin]),
    begin,
  };
};
