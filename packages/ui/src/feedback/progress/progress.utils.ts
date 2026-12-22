import type { ViewStyle } from 'react-native';

import { clamp01 } from '@/core/utils/track.utils';
import { COMPLETION_SIZE } from '@/feedback/completion/completion.constants';
import type { CompletionSize } from '@/feedback/completion/completion.types';
import { MARK_ROOM } from './progress.constants';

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

/** A bar `size` thick with fully round ends. */
export const getBarShape = (size: number): ViewStyle => ({
  height: size,
  borderRadius: size / 2,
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

/** The largest check that fits inside a ring. */
export const getMarkSize = (size: number, thickness: number): CompletionSize => {
  const room = size - 2 * (thickness + MARK_ROOM);
  return room >= COMPLETION_SIZE.lg ? 'lg' : room >= COMPLETION_SIZE.md ? 'md' : 'sm';
};

/** The ring's box, its two halves (windows half as wide) and the half circle that turns behind each. */
export const getArcShape = (size: number, thickness: number, color: string) => ({
  box: { width: size, height: size },
  ring: { width: size, height: size, borderRadius: size / 2, borderWidth: thickness },
  rightHalf: { left: size / 2, width: size / 2 },
  leftHalf: { left: 0, width: size / 2 },
  rightArc: { left: -size / 2, borderTopColor: color, borderRightColor: color },
  leftArc: { left: 0, borderTopColor: color, borderRightColor: color },
});
