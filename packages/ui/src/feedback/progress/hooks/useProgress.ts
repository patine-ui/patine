import { useRef } from 'react';

import { usePulseStyle } from '@/core/animation/hooks/usePulseStyle';
import { useStall } from '@/core/animation/hooks/useStall';
import type { Theme } from '@/core/theme/theme.types';
import type { CompletionStatus } from '@/feedback/completion/completion.types';
import { PROGRESS_LOOK } from '@/feedback/progress/progress.constants';
import { getProgressWork } from '@/feedback/progress/progress.utils';

export interface ProgressOptions {
  ratio: number | null;
  status: CompletionStatus | undefined;
  showCompletion: boolean;
  theme: Theme;
}

/** What a bar and a ring share: what the ink does, on which spring, and how it breathes when no new amount comes. */
export const useProgress = ({ ratio, status, showCompletion, theme }: ProgressOptions) => {
  const work = getProgressWork({ ratio, status, showCompletion });
  const { state, at, waiting } = work;
  const stalled = useStall(ratio, waiting, PROGRESS_LOOK.stallMs);
  const unknown = state === 'unknown';
  const breath = usePulseStyle({
    active: stalled,
    min: PROGRESS_LOOK.stallOpacity,
    still: unknown ? PROGRESS_LOOK.unknownStill : stalled ? PROGRESS_LOOK.stallStill : 1,
  });
  // Going down is a reset, and plainly one.
  const was = useRef({ at, down: false });
  if (was.current.at !== at) was.current = { at, down: at < was.current.at };
  return {
    ...work,
    breath,
    spring: was.current.down ? theme.motion.springs.snap : PROGRESS_LOOK.spring,
  };
};
