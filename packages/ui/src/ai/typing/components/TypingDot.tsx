import type { SharedValue } from 'react-native-reanimated';

import { TYPING_DOTS } from '@/ai/typing/typing.constants';
import { styles } from '@/ai/typing/typing.styles';
import { dotTurn } from '@/ai/typing/typing.utils';
import { FeelView } from '@/core/animation/feel';
import { useBreathStyle } from '@/core/animation/hooks/useBreathStyle';
import { fillOf } from '@/core/utils/style.utils';

/** One dot, lit at its own turn of the loop they share. */
export const TypingDot = ({ index, turn, color }: { index: number; turn: SharedValue<number>; color: string }) => {
  const breath = useBreathStyle(turn, { ...dotTurn(index, TYPING_DOTS.count), min: TYPING_DOTS.min });
  return <FeelView style={[styles.dot, fillOf(color), breath]} />;
};
