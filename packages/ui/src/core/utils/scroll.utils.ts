import type { ViewStyle } from 'react-native';

import { IS_WEB } from '@/core/core.constants';

/**
 * Turns how far a right-to-left row has scrolled from its start into its scroll view's `contentOffset.x`, and back. Native
 * counts from the left edge, so the start is the furthest it goes (`max`); browsers count down from 0.
 */
export const flipScrollX = (x: number, max: number) => (IS_WEB ? 0 - x : max - x);

/** Whether a scroll view's content is a column with a widest width, centred in it. */
export const isCentredColumn = (style: ViewStyle | null | undefined) => style?.maxWidth !== undefined && style.alignSelf === 'center';
