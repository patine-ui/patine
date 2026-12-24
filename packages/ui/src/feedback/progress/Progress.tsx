import { FeelView } from '@/core/animation/feel';
import { Text } from '@/core/primitives/Text';
import { View } from '@/core/primitives/View';
import { useTheme } from '@/core/theme/ThemeProvider';
import { FullMark } from './components/FullMark';
import { useProgress } from './hooks/useProgress';
import { PROGRESS_LOOK } from './progress.constants';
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
  showCompletion = false,
  height,
  theme: themeProp,
  style,
  styles: slots,
  ...rest
}: ProgressProps) => {
  const theme = useTheme(themeProp);
  const reading = getProgressReading({ value, max, formatValue });
  const progress = useProgress(reading.ratio, theme);
  const size = height ?? PROGRESS_LOOK.height;
  const sheet = themed(theme);
  const a11y = { ...reading.a11y, 'aria-label': typeof label === 'string' ? label : undefined };
  const track = [styles.track, sheet.track, getBarShape(size)];
  const bar = [getBarShape(size), sheet.indicator];
  // Two views, not one restyled: what an animated style wrote on a view stays there after it.
  const indicator = progress.indeterminate ? (
    <FeelView key="sweep" style={[bar, styles.fill, progress.segment, slots?.indicator]} />
  ) : (
    <FeelView key="fill" style={[bar, progress.fill, slots?.indicator]} />
  );
  if (!label && !showValue && !showCompletion)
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
        {showValue || showCompletion ? (
          <View style={[styles.end, sheet.end]}>
            {showCompletion ? <FullMark full={reading.ratio === 1} size="sm" theme={theme} style={styles.mark} /> : null}
            {showValue ? (
              <Text theme={theme} size="sm" color="textSecondary" font="numeric" style={slots?.value}>
                {reading.text}
              </Text>
            ) : null}
          </View>
        ) : null}
      </View>
      <View style={track}>{indicator}</View>
    </View>
  );
};
