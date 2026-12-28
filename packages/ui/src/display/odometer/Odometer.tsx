import { useMemo } from 'react';

import { IS_WEB } from '@/core/core.constants';
import { cs } from '@/core/core.styles';
import { Text } from '@/core/primitives/Text';
import { View } from '@/core/primitives/View';
import { ThemeScope } from '@/core/theme/ThemeProvider';
import { RollingDigit } from './components/RollingDigit';
import { useOdometer } from './hooks/useOdometer';
import { styles } from './odometer.styles';
import type { OdometerProps } from './odometer.types';

/**
 * A number whose digits roll to a new value: a cart's total, a balance, a count. Screen readers get the whole number as one
 * label. With reduce motion it changes at once.
 */
export const Odometer = (props: OdometerProps) => {
  const { value: _value, format: _format, size: _size, weight = 'semibold', color = 'text', theme, style, ...rest } = props;
  const { text, places, height, look: type } = useOdometer(props);
  const look = useMemo(
    () => ({
      size: type.size,
      weight,
      color,
      style: type.line,
      allowFontScaling: false,
    }),
    [type, weight, color]
  );
  return (
    <ThemeScope theme={theme}>
      {/* A number reads left to right in every language. */}
      <View accessible role={IS_WEB ? 'img' : undefined} aria-label={text} {...rest} style={[styles.row, cs.ltr, style]}>
        {places.map(({ key, char, digit }) => (
          <View key={key} aria-hidden>
            {digit === null ? (
              <Text font="numeric" {...look}>
                {char}
              </Text>
            ) : (
              <RollingDigit digit={digit} height={height} text={look} />
            )}
          </View>
        ))}
      </View>
    </ThemeScope>
  );
};
