import type { StyleProp, ViewStyle } from 'react-native';

import type { SharedValue } from 'react-native-reanimated';

import { FeelView } from '@/core/animation/feel';
import { useReachStyle } from '@/core/animation/hooks/useReachStyle';
import { View } from '@/core/primitives/View';
import { useTheme } from '@/core/theme/ThemeProvider';
import { lineStyles, styles } from '@/navigation/steps/steps.styles';
import { getStretch } from '@/navigation/steps/steps.utils';

interface Props {
  index: number;
  side: 'before' | 'after' | 'down';
  /** Where the flow has got to, in steps: every connector is a stretch of the one line it travels */
  reach: SharedValue<number>;
  hidden?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** A connector, filled as far as the flow has got. */
export const StepLine = ({ index, side, reach, hidden = false, style }: Props) => {
  const lines = lineStyles(useTheme());
  const vertical = side === 'down';
  const [from, to] = getStretch(index, side);
  const reached = useReachStyle(reach, from, to, vertical ? 'height' : 'width');
  return (
    <View style={[vertical ? [styles.lineVertical, lines.down] : [styles.line, lines.across], lines.off, style, hidden && styles.hidden]}>
      <FeelView style={[vertical ? lines.onDown : lines.onAcross, reached]} />
    </View>
  );
};
