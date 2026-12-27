import { useCallback, useEffect, useRef, useState } from 'react';

import type { SharedValue } from 'react-native-reanimated';

import { useReached } from '@/core/animation/hooks/useReached';
import { useReducedMotion } from '@/core/animation/hooks/useReducedMotion';
import { COMPLETION_STATUS } from '@/feedback/completion/completion.constants';
import type { CompletionStatus } from '@/feedback/completion/completion.types';
import { TEXT_OUT_MS } from '@/feedback/progress/progress.constants';

interface EndOptions {
  done: boolean;
  failed: boolean;
  /** An amount stands where the mark will be */
  written: boolean;
  /** How much is filled, as drawn */
  length: SharedValue<number>;
  /** The ink has come to the end */
  onLand: () => void;
}

/** How it ended, once the ink is seen to arrive or at once for a failure, and the mark of it, once the amount has left its place. */
export const useProgressEnd = ({ done, failed, written, length, onLand }: EndOptions) => {
  // One that mounts full has arrived already.
  const [landed, setLanded] = useState(done);
  if (landed && !done) setLanded(false);
  const latest = useRef(onLand);
  latest.current = onLand;
  const land = useCallback(() => {
    setLanded(true);
    latest.current();
  }, []);
  useReached(length, 1, done && !landed, land);
  const ended = failed || (done && landed);
  const reduced = useReducedMotion();
  const waits = written && !reduced;
  const [cleared, setCleared] = useState(ended);
  if (cleared && !ended) setCleared(false);
  useEffect(() => {
    if (!ended || !waits) return;
    const timer = setTimeout(() => setCleared(true), TEXT_OUT_MS);
    return () => clearTimeout(timer);
  }, [ended, waits]);
  const end: CompletionStatus = failed ? COMPLETION_STATUS.error : COMPLETION_STATUS.success;
  return {
    ended,
    mark: ended && (cleared || !waits) ? end : COMPLETION_STATUS.idle,
  };
};
