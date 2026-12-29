import { useMemo } from 'react';

import { IS_WEB } from '@/core/core.constants';
import { cs } from '@/core/core.styles';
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
  const { text, up, still, wheels, remove, height, look: type } = useOdometer(props);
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
        {/* With reduce motion a changed digit is a new one, drawn in place at once: a wheel moved by an effect is a frame late. */}
        {wheels.map(({ key, ...wheel }) => (
          <RollingDigit
            key={still ? `${key}:${wheel.digit}` : key}
            id={key}
            {...wheel}
            up={up}
            height={height}
            text={look}
            onGone={remove}
          />
        ))}
      </View>
    </ThemeScope>
  );
};
