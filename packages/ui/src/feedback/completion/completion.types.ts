import type { StyleProp, ViewProps, ViewStyle } from 'react-native';

import type { ButtonProps, ButtonStatus } from '@/actions/button/button.types';
import type { InkRingState } from '@/core/animation/animation.types';
import type { SlotStyles, ThemableProps } from '@/core/core.types';
import type { Theme } from '@/core/theme/theme.types';
import type { COMPLETION_SIZE } from './completion.constants';

export type CompletionStatus = ButtonStatus;
export type CompletionSize = keyof typeof COMPLETION_SIZE;
type Ended = 'success' | 'error';

export interface CompletionProps extends Omit<ViewProps, 'children' | 'style' | 'role'>, ThemableProps {
  /**
   * 'idle' draws nothing and keeps its place, 'pending' ink on its orbit, 'success' closes the ring and lands a check in it, 'error'
   * stops it and lands a cross. Takes a TanStack Query mutation's `status` as is
   */
  status: CompletionStatus;
  /** Words screen readers hear for each status. Default: 'Loading…', 'Done' and 'Failed' */
  statusLabels?: ButtonProps['statusLabels'];
  /** 'sm' (28), 'md' (48), 'lg' (72), or its side in points, 24 or more. Default: 'md' */
  size?: CompletionSize | number;
  /** Called once the check or the cross has been drawn and seen, to move on. Not for one it mounts with */
  onDone?: (status: Ended) => void;
  /** The box around the mark, for layout */
  style?: StyleProp<ViewStyle>;
  /** Styles for its parts: `ring`, `core` */
  styles?: SlotStyles<'ring' | 'core'>;
}

export interface CompletionLook {
  ring: keyof Theme['colors'];
  trackOpacity: number;
  core: Record<Ended, keyof Theme['colors']>;
  mark: Record<Ended, keyof Theme['colors']>;
  ringShare: number;
  gapShare: number;
  min: number;
  markShare: number;
  markShareSmall: number;
}

/** A mark's sizes, in points: no ring inside a `ProgressCircle`, which is one, and no core where there's no room for it. */
export interface CompletionShape {
  side: number;
  ring: number;
  core: number;
}

/** How the parts go from one status to the next, in ms after the change. */
export interface CompletionPlan {
  ring: InkRingState;
  /** How long the ring takes to close or drain, and how long it waits */
  ringMs?: number;
  ringDelay?: number;
  track: number;
  core: number;
  mark: number;
  /** When the sound and the haptic are given: as the ring closes, or as it brakes */
  land: number;
}

export interface CompletionMarkProps extends Omit<CompletionProps, 'size'> {
  shape: CompletionShape;
  /** Called as the ring closes, or as it brakes */
  onLand?: () => void;
}
