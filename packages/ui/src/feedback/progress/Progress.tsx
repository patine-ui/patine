import { Text } from '@/core/primitives/Text';
import { View } from '@/core/primitives/View';
import { useTheme } from '@/core/theme/ThemeProvider';
import { Completion } from '@/feedback/completion/Completion';
import { Amount } from './components/Amount';
import { Bar } from './components/Bar';
import { useBar } from './hooks/useBar';
import { styles, themed } from './progress.styles';
import type { ProgressProps } from './progress.types';
import { getProgressReading } from './progress.utils';

/**
 * A bar of ink that shows how far a task has got and never passes its value, or runs along its track while that's unknown (still when
 * reducing motion). With a `status` it breathes when no new amount comes, and ends in a mark where the amount was. `label` and
 * `showValue` add a line of text above it. Read by screen readers as a progress bar with its percentage, or `formatValue`'s text.
 */
export const Progress = ({
  value,
  max = 100,
  label,
  showValue = false,
  formatValue,
  showCompletion = false,
  status,
  statusLabels,
  height,
  theme: themeProp,
  style,
  styles: slots,
  ...rest
}: ProgressProps) => {
  const theme = useTheme(themeProp);
  const reading = getProgressReading({ value, max, formatValue });
  const bar = useBar({ ratio: reading.ratio, status, showCompletion, theme, written: showValue });
  const sheet = themed(theme);
  const a11y = { ...reading.a11y, 'aria-label': typeof label === 'string' ? label : undefined };
  const track = { bar, height, theme, indicator: slots?.indicator };
  if (!label && !showValue && !bar.ends) return <Bar {...a11y} {...track} style={style} {...rest} />;
  return (
    <View {...a11y} style={[sheet.labelled, style]} {...rest}>
      <View style={[styles.header, sheet.header]}>
        <Text theme={theme} size="sm" weight="medium" style={[styles.label, slots?.label]}>
          {label}
        </Text>
        {showValue || bar.ends ? (
          <View style={[styles.end, bar.ends && styles.marked]}>
            {showValue ? (
              <Amount given={bar.ended}>
                <Text theme={theme} size="sm" color="textSecondary" font="numeric" style={slots?.value}>
                  {reading.text}
                </Text>
              </Amount>
            ) : null}
            {bar.ends ? <Completion status={bar.mark} statusLabels={statusLabels} size="sm" theme={theme} style={styles.mark} /> : null}
          </View>
        ) : null}
      </View>
      <Bar {...track} />
    </View>
  );
};
