import { Text } from '@/core/primitives/Text';
import { AnimatedView, View } from '@/core/primitives/View';
import { useComponentTheme } from '@/core/theme/ThemeProvider';
import { useProgress } from './hooks/useProgress';
import { PROGRESS_DESIGN } from './progress.constants';
import { styles, themed } from './progress.styles';
import type { ProgressProps } from './progress.types';
import { getBarShape, getProgressReading } from './progress.utils';

/**
 * A bar showing how far a task has got, or a segment sweeping across while that's unknown (still when reducing motion).
 * `label` and `showValue` add a line of text above it. Read by screen readers as a progress bar with its percentage, or
 * `formatValue`'s text.
 */
export const Progress = ({
  value,
  max = 100,
  label,
  showValue = false,
  formatValue,
  height,
  theme: themeProp,
  design,
  style,
  styles: slots,
  ...rest
}: ProgressProps) => {
  const { theme } = useComponentTheme(themeProp, design);
  const reading = getProgressReading({ value, max, formatValue });
  const progress = useProgress(reading.ratio);
  const size = height ?? PROGRESS_DESIGN[theme.design].height;
  const sheet = themed(theme);
  const a11y = { ...reading.a11y, 'aria-label': typeof label === 'string' ? label : undefined };
  const track = [styles.track, sheet.track, getBarShape(size)];
  const indicator = (
    <AnimatedView
      style={[
        getBarShape(size),
        sheet.indicator,
        progress.indeterminate ? [styles.fill, progress.segment] : progress.fill,
        slots?.indicator,
      ]}
    />
  );
  if (!label && !showValue)
    return (
      <View {...a11y} style={[track, style]} {...rest}>
        {indicator}
      </View>
    );
  return (
    <View {...a11y} style={[sheet.labelled, style]} {...rest}>
      <View style={[styles.header, sheet.header]}>
        <Text theme={theme} size="sm" weight="medium" style={[styles.label, slots?.label]}>
          {label}
        </Text>
        {showValue ? (
          <Text theme={theme} size="sm" color="textSecondary" font="numeric" style={slots?.value}>
            {reading.text}
          </Text>
        ) : null}
      </View>
      <View style={track}>{indicator}</View>
    </View>
  );
};
