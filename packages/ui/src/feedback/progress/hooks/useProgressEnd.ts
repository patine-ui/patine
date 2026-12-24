import { useCallback, useRef, useState } from 'react';

import type { SharedValue } from 'react-native-reanimated';

import { useReached } from '@/core/animation/hooks/useReached';
import { COMPLETION_STATUS } from '@/feedback/completion/completion.constants';
import type { CompletionStatus } from '@/feedback/completion/completion.types';

interface EndOptions {
  done: boolean;
  failed: boolean;
  /** How much is filled, as drawn */
  length: SharedValue<number>;
  /** The ink has come to the end */
  onLand: () => void;
}

/** What the mark shows: the check only once the ink is seen to arrive, and the cross at once. */
export const useProgressEnd = ({ done, failed, length, onLand }: EndOptions): CompletionStatus => {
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
  if (failed) return COMPLETION_STATUS.error;
  return done && landed ? COMPLETION_STATUS.success : COMPLETION_STATUS.idle;
};
