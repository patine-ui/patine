import type { StyleProp, ViewProps, ViewStyle } from 'react-native';

import type { ButtonProps, ButtonStatus } from '@/actions/button/button.types';
import type { ThemableProps } from '@/core/core.types';
import type { COMPLETION_SIZE } from './completion.constants';

export type CompletionStatus = ButtonStatus;
export type CompletionSize = keyof typeof COMPLETION_SIZE;

export interface CompletionProps extends Omit<ViewProps, 'children' | 'style' | 'role'>, ThemableProps {
  /**
   * 'idle' draws nothing and keeps its place, 'pending' a spinner, 'success' a drawn check, 'error' a cross. Takes a TanStack
   * Query mutation's `status` as is
   */
  status: CompletionStatus;
  /** Words screen readers hear for each status. Default: 'Loading…', 'Done' and 'Failed' */
  statusLabels?: ButtonProps['statusLabels'];
  /** 'sm' (28), 'md' (48) or 'lg' (72). Default: 'md' */
  size?: CompletionSize;
  /** Called once the check or the cross has been drawn and seen, to move on. Not for one it mounts with */
  onDone?: (status: 'success' | 'error') => void;
  /** The box around the mark, for layout */
  style?: StyleProp<ViewStyle>;
}
