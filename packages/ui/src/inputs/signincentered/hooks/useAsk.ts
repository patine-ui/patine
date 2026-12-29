import { useCallback, useEffect, useRef, useState } from 'react';

import type { SignInAnswer, SignInAsk, SignInProblem } from '@/inputs/signincentered/signin.types';
import { readAnswer } from '@/inputs/signincentered/signin.utils';

/** Asks the app one thing at a time. A new question calls off the one before, and an answer to one that was called off is not heard. */
export const useAsk = (onProblem: (problem: SignInProblem) => void): SignInAsk => {
  const [busy, setBusy] = useState<SignInAsk['busy']>(null);
  const [problem, setProblem] = useState<SignInAsk['problem']>(null);
  const going = useRef<AbortController | null>(null);
  const again = useRef<() => void>(() => undefined);
  const heard = useRef(onProblem);
  heard.current = onProblem;

  const fail = useCallback((found: SignInProblem) => {
    setProblem(found);
    heard.current(found);
  }, []);
  const stop = useCallback(() => {
    going.current?.abort();
    going.current = null;
    setBusy(null);
  }, []);
  const ask = useCallback<SignInAsk['ask']>(
    async (work, call, yes) => {
      stop();
      const mine = new AbortController();
      going.current = mine;
      again.current = () => ask(work, call, yes);
      setBusy(work);
      setProblem(null);
      let answer: SignInAnswer;
      try {
        answer = (await call(mine.signal)) ?? undefined;
      } catch {
        answer = { refused: 'offline' };
      }
      if (going.current !== mine) return;
      going.current = null;
      setBusy(null);
      const { person, problem: found, cancelled } = readAnswer(answer, work);
      if (found) fail(found);
      else if (!cancelled) yes(person);
    },
    [stop, fail]
  );
  useEffect(
    () => () => {
      going.current?.abort();
      going.current = null;
    },
    []
  );
  return {
    busy,
    problem,
    ask,
    stop,
    retry: useCallback(() => again.current(), []),
    fail,
    forgive: useCallback(() => setProblem(null), []),
  };
};
