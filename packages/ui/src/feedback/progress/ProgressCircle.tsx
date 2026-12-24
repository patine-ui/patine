import { INK_CAPS_FROM } from '@/core/animation/animation.constants';
import { FeelView } from '@/core/animation/feel';
import { InkRing } from '@/core/components/InkRing';
import { ringShape } from '@/core/components/ring.utils';
import { cs } from '@/core/core.styles';
import { Text } from '@/core/primitives/Text';
import { View } from '@/core/primitives/View';
import { useTheme } from '@/core/theme/ThemeProvider';
import { CompletionMark } from '@/feedback/completion/components/CompletionMark';
import { Amount } from './components/Amount';
import { useCircle } from './hooks/useCircle';
import { CIRCLE_SIZE, PROGRESS_LOOK } from './progress.constants';
import { styles } from './progress.styles';
import type { ProgressCircleProps } from './progress.types';
import { getCoreShape, getProgressReading } from './progress.utils';

/**
 * Progress as a ring of ink that fills clockwise from the top, with the percentage or anything else in the middle, where the mark lands
 * at the end; without a `value` the ink runs round. Drawn with views, so it needs no SVG.
 */
export const ProgressCircle = ({
  value,
  max = 100,
  showValue = false,
  formatValue,
  showCompletion = false,
  status,
  statusLabels,
  size = CIRCLE_SIZE,
  thickness = Math.max(INK_CAPS_FROM, Math.round(size / 10)),
  color = 'primary',
  theme: themeProp,
  style,
  children,
  ...rest
}: ProgressCircleProps) => {
  const theme = useTheme(themeProp);
  const reading = getProgressReading({ value, max, formatValue });
  const track = ringShape(size, thickness, theme.colors[PROGRESS_LOOK.track]);
  const middle =
    children ??
    (showValue ? (
      <Text theme={theme} size={size < 64 ? 'xs' : 'md'} weight="semibold" font="numeric">
        {reading.text}
      </Text>
    ) : null);
  const { ring, breath, ends, ended, mark } = useCircle({
    ratio: reading.ratio,
    status,
    showCompletion,
    theme,
    size,
    thickness,
    written: !!middle,
  });
  return (
    <View {...reading.a11y} style={[styles.circle, cs.ltr, track.box, style]} {...rest}>
      <View style={[styles.ring, track.ring]} />
      <FeelView style={[styles.ring, breath]}>
        <InkRing ring={ring} size={size} stroke={thickness} color={theme.colors[color]} />
      </FeelView>
      {middle ? <Amount given={ended}>{middle}</Amount> : null}
      {ends ? (
        <CompletionMark status={mark} statusLabels={statusLabels} shape={getCoreShape(size, thickness)} theme={theme} style={styles.ring} />
      ) : null}
    </View>
  );
};
