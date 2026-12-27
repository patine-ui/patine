import type { Theme } from '@/core';
import { FeelView } from '@/core/animation/feel';
import { useStretchStyle } from '@/core/animation/hooks/useStretchStyle';
import { cs } from '@/core/core.styles';
import type { SlotStyles } from '@/core/core.types';
import { View } from '@/core/primitives/View';
import { useDirection } from '@/core/theme/ThemeProvider';
import { styles, themed } from '@/pickers/calendar/calendar.styles';
import type { BandSpan, CalendarSlot } from '@/pickers/calendar/calendar.types';
import { getBandBox, getDaySize } from '@/pickers/calendar/calendar.utils';

interface RangeBandProps extends BandSpan {
  height: number;
  theme: Theme;
  slots?: SlotStyles<CalendarSlot>;
}

/** A range's band through one week, behind its days: it stretches out of its first day, and with the range as it changes. */
export const RangeBand = ({ start, end, height, theme, slots }: RangeBandProps) => {
  const stretch = useStretchStyle({ start, end, rtl: useDirection() === 'rtl', spring: theme.motion.springs.snap });
  return (
    <View aria-hidden pointerEvents="none" style={[cs.fill, cs.ltr]}>
      <FeelView style={[styles.band, getBandBox(height, getDaySize(height)), themed(theme).band, slots?.rangeBand, stretch]} />
    </View>
  );
};
