import { FeelView } from '@/core/animation';
import { cs } from '@/core/core.styles';
import { Text } from '@/core/primitives/Text';
import { AnimatedView, View } from '@/core/primitives/View';
import { useTheme } from '@/core/theme/ThemeProvider';
import { FullMark } from './components/FullMark';
import { useProgressCircle } from './hooks/useProgressCircle';
import { CIRCLE_SIZE } from './progress.constants';
import { styles, themed } from './progress.styles';
import type { ProgressCircleProps } from './progress.types';
import { getArcShape, getMarkSize, getProgressReading } from './progress.utils';

/**
 * Progress as a ring that fills clockwise from the top, with the percentage or anything else in the middle; without a
 * `value`, a quarter of it turns. Drawn with views, so it needs no SVG.
 */
export const ProgressCircle = ({
  value,
  max = 100,
  showValue = false,
  formatValue,
  showCompletion = false,
  size = CIRCLE_SIZE,
  thickness = Math.max(2, Math.round(size / 10)),
  color = 'primary',
  theme: themeProp,
  style,
  children,
  ...rest
}: ProgressCircleProps) => {
  const theme = useTheme(themeProp);
  const reading = getProgressReading({ value, max, formatValue });
  const full = showCompletion && reading.ratio === 1;
  const circle = useProgressCircle(reading.ratio, theme);
  const shape = getArcShape(size, thickness, theme.colors[color]);
  return (
    <View {...reading.a11y} style={[styles.circle, shape.box, style]} {...rest}>
      <View style={[styles.ring, shape.ring, themed(theme).ring]} />
      <AnimatedView style={[styles.ring, shape.box, circle.ring]}>
        <View style={[styles.half, shape.rightHalf]}>
          <FeelView style={[shape.ring, styles.arc, shape.rightArc, circle.right]} />
        </View>
        <View style={[styles.half, shape.leftHalf]}>
          <FeelView style={[shape.ring, styles.arc, shape.leftArc, circle.left]} />
        </View>
      </AnimatedView>
      {children ??
        (showValue && !full ? (
          <Text theme={theme} size={size < 64 ? 'xs' : 'md'} weight="semibold" font="numeric">
            {reading.text}
          </Text>
        ) : null)}
      {showCompletion ? <FullMark full={full} size={getMarkSize(size, thickness)} theme={theme} style={cs.fill} /> : null}
    </View>
  );
};
