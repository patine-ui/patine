import { Text } from '@/core/primitives/Text';
import { AnimatedView, View } from '@/core/primitives/View';
import { useComponentTheme } from '@/core/theme/ThemeProvider';
import { useProgressCircle } from './hooks/useProgressCircle';
import { CIRCLE_SIZE } from './progress.constants';
import { styles, themed } from './progress.styles';
import type { ProgressCircleProps } from './progress.types';
import { getArcShape, getProgressReading } from './progress.utils';

/**
 * Progress as a ring that fills clockwise from the top, with the percentage or anything else in the middle; without a
 * `value`, a quarter of it turns. Drawn with views, so it needs no SVG.
 */
export const ProgressCircle = ({
  value,
  max = 100,
  showValue = false,
  formatValue,
  size = CIRCLE_SIZE,
  thickness = Math.max(2, Math.round(size / 10)),
  color = 'primary',
  theme: themeProp,
  design,
  style,
  children,
  ...rest
}: ProgressCircleProps) => {
  const { theme } = useComponentTheme(themeProp, design);
  const reading = getProgressReading({ value, max, formatValue });
  const circle = useProgressCircle(reading.ratio);
  const shape = getArcShape(size, thickness, theme.colors[color]);
  return (
    <View {...reading.a11y} style={[styles.circle, shape.box, style]} {...rest}>
      <View style={[styles.ring, shape.ring, themed(theme).ring]} />
      <AnimatedView style={[styles.ring, shape.box, circle.ring]}>
        <View style={[styles.half, shape.rightHalf]}>
          <AnimatedView style={[shape.ring, styles.arc, shape.rightArc, circle.right]} />
        </View>
        <View style={[styles.half, shape.leftHalf]}>
          <AnimatedView style={[shape.ring, styles.arc, shape.leftArc, circle.left]} />
        </View>
      </AnimatedView>
      {children ??
        (showValue ? (
          <Text theme={theme} size={size < 64 ? 'xs' : 'md'} weight="semibold" font="numeric">
            {reading.text}
          </Text>
        ) : null)}
    </View>
  );
};
