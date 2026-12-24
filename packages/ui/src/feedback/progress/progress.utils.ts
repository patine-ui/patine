import type { ViewStyle } from 'react-native';

import type { InkTrackState } from '@/core/animation/animation.types';
import { clamp01 } from '@/core/utils/track.utils';
import { COMPLETION_STATUS } from '@/feedback/completion/completion.constants';
import type { CompletionShape, CompletionStatus } from '@/feedback/completion/completion.types';
import { gapOf } from '@/feedback/completion/completion.utils';
import { CORE_FROM } from './progress.constants';

interface ProgressReading {
  value: number | null | undefined;
  max: number;
  formatValue?: (value: number, max: number) => string;
}

/** The value as a share of `max`, from 0 to 1, or `null` while indeterminate. */
export const getProgressRatio = (value: number | null | undefined, max: number): number | null => {
  if (value == null || !Number.isFinite(value)) return null;
  if (max <= 0) return 0;
  return clamp01(value / max);
};

/** A bar `size` thick, with ends as round as the theme goes. */
export const getBarShape = (size: number, radius: number): ViewStyle => ({
  height: size,
  borderRadius: Math.min(size / 2, radius),
});

/** The amount as text, and what a screen reader hears: a progress bar with its percentage, and the text when it's your own. */
export const getProgressReading = ({ value, max, formatValue }: ProgressReading) => {
  const ratio = getProgressRatio(value, max);
  const percent = ratio === null ? undefined : Math.round(ratio * 100);
  const custom = ratio === null || value == null ? undefined : formatValue?.(value, max);
  return {
    ratio,
    text: custom ?? (percent === undefined ? '' : `${percent}%`),
    a11y: {
      accessible: true,
      role: 'progressbar' as const,
      'aria-busy': ratio === null,
      'aria-valuemin': 0,
      'aria-valuemax': 100,
      'aria-valuenow': percent,
      'aria-valuetext': custom,
    },
  };
};

interface ProgressWork {
  ratio: number | null;
  status: CompletionStatus | undefined;
  showCompletion: boolean;
}

/** What the ink does, from the amount and the work behind it. A gauge, which has no `status`, never waits and never ends. */
export const getProgressWork = ({ ratio, status, showCompletion }: ProgressWork) => {
  const failed = status === COMPLETION_STATUS.error;
  const done = status === COMPLETION_STATUS.success || (showCompletion && ratio === 1 && !failed);
  const at = done ? 1 : ratio;
  const state: InkTrackState = failed ? 'held' : at === null ? 'unknown' : 'known';
  return {
    state,
    at: at ?? 0,
    done,
    failed,
    /** It should hear of a new amount before long */
    waiting: status === COMPLETION_STATUS.pending && at !== null && at < 1,
    /** It ends in a mark, which has its place kept */
    ends: showCompletion || status !== undefined,
  };
};

/** The mark inside a ring of progress: the ring is its orbit, so it draws none, and a small one has no room for a core. */
export const getCoreShape = (size: number, thickness: number): CompletionShape => ({
  side: size,
  ring: 0,
  core: size < CORE_FROM ? 0 : Math.max(0, size - 2 * (thickness + gapOf(size))),
});
