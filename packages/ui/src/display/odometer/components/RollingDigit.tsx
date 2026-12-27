import { memo } from 'react';

import { FeelView } from '@/core/animation/feel';
import { useArriveStyle } from '@/core/animation/hooks/useArriveStyle';
import { useSpringTo } from '@/core/animation/hooks/useSpringTo';
import { Text } from '@/core/primitives/Text';
import { View } from '@/core/primitives/View';
import { useTheme } from '@/core/theme/ThemeProvider';
import { DIGITS } from '@/display/odometer/odometer.constants';
import { styles } from '@/display/odometer/odometer.styles';
import type { RollingDigitProps } from '@/display/odometer/odometer.types';

const COUNT = DIGITS.split('\n').length;

/** One place: the ten digits in a column behind a window one line tall, sprung to the one it shows. A digit that stays isn't drawn again. */
export const RollingDigit = memo(({ digit, height, text }: RollingDigitProps) => {
  // `useArriveStyle` is in place at 1 and moves up a line for each step past it, so 0 rests at 1 and 9 at 10.
  const at = useSpringTo(digit + 1, useTheme().motion.springs.heavy);
  const rolled = useArriveStyle(at, { y: height });
  const box = { height };
  const column = { height: height * COUNT };
  return (
    <View style={[styles.window, box]}>
      {/* Room for all ten: a phone measures text inside its parent's size, and in the window's it would keep only the first line. */}
      <FeelView style={[column, rolled]}>
        <Text font="numeric" {...text}>
          {DIGITS}
        </Text>
      </FeelView>
    </View>
  );
});
