import type { SharedValue } from 'react-native-reanimated';

import { MARK_STROKE, MARK_STROKES } from '@/actions/button/button.constants';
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

interface StatusMarkProps {
  mark: Mark;
  on: boolean;
  color: string;
  /** How long it waits before it's drawn, in ms. Default: 0 */
  delay?: number;
  /** One that mounts on is there already, still. Default: true */
  settled?: boolean;
}

const Stroke = ({ at, mark, index, color }: { at: SharedValue<number>; mark: Mark; index: 0 | 1; color: string }) => {
  const stroke = MARK_STROKES[mark][index];
  const drawn = useStrokeStyle(at, { ...PARTS[index], angle: stroke.angle, x: stroke.x, y: stroke.y - MARK_STROKE / 2 });
  return <FeelView style={[strokeStyle(stroke, color), drawn]} />;
};

/**
 * The check or the cross, drawn stroke by stroke with views, as a hand draws them: the same mark in every font and on every
 * platform. Drawn at once with reduce motion.
 */
export const StatusMark = ({ mark, on, color, delay = 0, settled = true }: StatusMarkProps) => {
  const at = useEaseTo(on ? 1 : 0, DURATION.base, on ? delay : 0, on && settled ? 1 : 0);
  return (
    <View style={styles.mark}>
      <Stroke at={at} mark={mark} index={0} color={color} />
      <Stroke at={at} mark={mark} index={1} color={color} />
    </View>
  );
};
