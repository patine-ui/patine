import { memo } from 'react';

import { FeelView } from '@/core/animation/feel';
import { useRoll } from '@/core/animation/hooks/useRoll';
import { Text } from '@/core/primitives/Text';
import { View } from '@/core/primitives/View';
import { useTheme } from '@/core/theme/ThemeProvider';
import { DIGITS, UNPADDED_DIGITS } from '@/display/odometer/odometer.constants';
import { styles } from '@/display/odometer/odometer.styles';
import type { RollingDigitProps } from '@/display/odometer/odometer.types';

const COUNT = DIGITS.split('\n').length;

/**
 * One place: a digit's column behind a window one line tall, sprung to the one it shows, or a separator that stays still. A place the
 * number gains or loses fades with the roll. A place that stays isn't drawn again.
 */
export const RollingDigit = memo(({ digit, char, height, text, id, onGone, ...wheel }: RollingDigitProps) => {
  const { column, fade } = useRoll({
    ...wheel,
    digit: digit ?? 0,
    height,
    spring: useTheme().motion.springs.heavy,
    onGone: () => onGone(id),
  });
  // A place that shows 0 itself keeps it: that's a real zero, as the tens of 100 are.
  const digits = (wheel.fresh || wheel.leaving) && digit !== 0 ? UNPADDED_DIGITS : DIGITS;
  const box = { height };
  const tall = { height: height * COUNT };
  return (
    <FeelView aria-hidden style={fade}>
      {digit === null ? (
        <Text font="numeric" {...text}>
          {char}
        </Text>
      ) : (
        <View style={[styles.window, box]}>
          {/* Room for them all: a phone measures text inside its parent's size, and in the window's it would keep only the first line. */}
          <FeelView style={[tall, column]}>
            <Text font="numeric" {...text}>
              {digits}
            </Text>
          </FeelView>
        </View>
      )}
    </FeelView>
  );
});
