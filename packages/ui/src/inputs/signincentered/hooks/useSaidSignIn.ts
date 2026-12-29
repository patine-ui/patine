import { useEffect, useMemo, useRef } from 'react';

import { announce } from '@/core/a11y/a11y.utils';
import { useReducedMotion } from '@/core/animation/hooks/useReducedMotion';
import { useFeedback } from '@/core/feedback/FeedbackScope';
import { useLabels } from '@/core/theme/ThemeProvider';
import { IN_MS } from '@/inputs/signincentered/signin.constants';
import type { SignInCenteredProps } from '@/inputs/signincentered/signin.types';
import { headOf, momentOf, problemHead } from '@/inputs/signincentered/signin.utils';
import { useSignIn } from './useSignIn';

/** `useSignIn` with a voice: what is shown over the box, read out and felt at each turn, once. */
export const useSaidSignIn = (props: SignInCenteredProps) => {
  const { title, description, labels: own } = props;
  const words = useLabels().signIn;
  const labels = useMemo(
    () => ({
      ...words,
      ...own,
      title: title ?? own?.title ?? words.title,
      line: description ?? own?.line ?? words.line,
    }),
    [words, own, title, description]
  );
  const app = useRef(props);
  app.current = props;
  const still = useReducedMotion();
  const { giveFeedback } = useFeedback();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const state = useSignIn({
    ...props,
    onProblem: (problem) => {
      giveFeedback('error');
      const { title: said, line } = problemHead(problem, labels);
      announce([said, line].filter(Boolean).join('. '), { assertive: true });
    },
    onSent: (again) => {
      giveFeedback('send');
      if (again) announce(labels.sentAgain);
    },
    onIn: (person) => {
      giveFeedback('success');
      timer.current = setTimeout(() => app.current.onSignedIn?.(person), still ? IN_MS / 2 : IN_MS);
    },
  });
  const head = headOf(state, labels);
  const { step, lockedUntil } = state;
  // A step says where it is as it is reached, and the end of a lock is said too.
  const last = useRef({ step, locked: false });
  useEffect(() => {
    const { step: was, locked } = last.current;
    last.current = {
      step,
      locked: lockedUntil > 0,
    };
    if (was !== step) announce(`${head.title}. ${head.line}`);
    else if (locked && !lockedUntil) announce(labels.opened);
  }, [step, lockedUntil, head.title, head.line, labels]);
  return {
    state,
    labels,
    head,
    moment: momentOf(state),
  };
};
