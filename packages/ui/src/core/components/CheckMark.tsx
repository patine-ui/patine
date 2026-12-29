import { type StyleProp, StyleSheet, type TextStyle, type ViewStyle } from 'react-native';

import { FeelView } from '@/core/animation/feel';
import { useSpringPop } from '@/core/animation/hooks/useSpringPop';
import { cs } from '@/core/core.styles';
import { View } from '@/core/primitives/View';
import { useTheme } from '@/core/theme/ThemeProvider';
import { strokeOf } from '@/core/utils/style.utils';
import { checkOf, styles } from './components.styles';

interface CheckMarkProps {
  on: boolean;
  /** Default: the theme's `primaryText`, or the `color` in `style` */
  color?: string;
  /** Default: 18. The mark is drawn at it: scaled up it would be jagged on iOS */
  size?: number;
  style?: StyleProp<TextStyle>;
}

/** A drawn check that springs in and out: the Checkbox's own, for a chosen row or a finished step, the same in every font. It keeps its place while off. */
export const CheckMark = ({ on, color, size, style }: CheckMarkProps) => {
  const theme = useTheme();
  const popped = useSpringPop(on, theme.motion.springs.bounce);
  // Text's own keys, from when the mark was a character: the colour still counts.
  const { color: own, ...box } = StyleSheet.flatten(style) ?? {};
  const drawn = size === undefined ? undefined : checkOf(size);
  return (
    <FeelView aria-hidden style={[styles.checkMark, drawn?.box, cs.ltr, box as ViewStyle, popped]}>
      <View style={[styles.checkArms, drawn?.arms, strokeOf(String(own ?? color ?? theme.colors.primaryText))]} />
    </FeelView>
  );
};
