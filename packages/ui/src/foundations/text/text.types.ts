import type { StyleProp, ViewStyle } from 'react-native';

import type { SlotStyles } from '@/core/core.types';
import type { TextProps } from '@/core/primitives/primitives.types';
import type { TextSize } from '@/core/theme/theme.types';
import type { HEADING_SIZE } from './text.constants';

export type { TextLeading, TextProps, TextTracking, TextVariant, ThemeColor } from '@/core/primitives/primitives.types';

export type HeadingLevel = keyof typeof HEADING_SIZE;

export interface HeadingProps extends Omit<TextProps, 'size' | 'variant'> {
  /** 1 to 4. Sets the size and, for screen readers and the web's `<h1>`–`<h4>`, the heading level. Default: 2 */
  level?: HeadingLevel;
  /** Overrides the size the level gives */
  size?: TextSize;
}

export interface ReadMoreProps extends Omit<TextProps, 'numberOfLines' | 'ellipsizeMode' | 'style' | 'ref' | 'id' | 'onLayout'> {
  /** How many lines show while it's shut. Default: 3 */
  lines?: number;
  /** Open, when you control it. Pair with `onOpenChange` */
  open?: boolean;
  /** Open at first, when it keeps its own state. Default: false */
  defaultOpen?: boolean;
  /** Called when the user opens or shuts it. Not when `open` changes */
  onOpenChange?: (open: boolean) => void;
  /** The button while the text is cut. Default: 'Show more' */
  moreLabel?: string;
  /** The button while all of it shows. Default: 'Show less' */
  lessLabel?: string;
  /** The outer view, for layout */
  style?: StyleProp<ViewStyle>;
  /** Styles for its parts: `text`, `label` */
  styles?: SlotStyles<'text' | 'label'>;
}
