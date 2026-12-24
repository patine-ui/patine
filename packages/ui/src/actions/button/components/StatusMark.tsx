import type { SharedValue } from 'react-native-reanimated';

import { MARK_STROKES } from '@/actions/button/button.constants';
import { styles } from '@/actions/button/button.styles';
import { strokeStyle } from '@/actions/button/button.utils';
import { DURATION } from '@/core/animation/animation.constants';
import { FeelView } from '@/core/animation/feel';
import { useEaseTo } from '@/core/animation/hooks/useEaseTo';
import { useStrokeStyle } from '@/core/animation/hooks/useStrokeStyle';
import { View } from '@/core/primitives/View';

/** When each stroke is drawn, as shares of the whole. */
const PARTS = [
  { from: 0, to: 0.4 },
  { from: 0.4, to: 1 },
] as const;

type Mark = keyof typeof MARK_STROKES;

const Stroke = ({ at, mark, index, color }: { at: SharedValue<number>; mark: Mark; index: 0 | 1; color: string }) => {
  const stroke = MARK_STROKES[mark][index];
  const drawn = useStrokeStyle(at, { ...PARTS[index], angle: stroke.angle });
  return <FeelView style={[strokeStyle(stroke, color), drawn]} />;
};

/**
 * The check or the cross, drawn stroke by stroke with views, as a hand draws them: the same mark in every font and on every
 * platform. Drawn at once with reduce motion.
 */
export const StatusMark = ({ mark, on, color }: { mark: Mark; on: boolean; color: string }) => {
  const at = useEaseTo(on ? 1 : 0, DURATION.base);
  return (
    <View style={styles.mark}>
      <Stroke at={at} mark={mark} index={0} color={color} />
      <Stroke at={at} mark={mark} index={1} color={color} />
    </View>
  );
};
