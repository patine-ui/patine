import { FeelView } from '@/core/animation/feel';
import { useSpanStyle } from '@/core/animation/hooks/useSpanStyle';
import { View } from '@/core/primitives/View';
import { styles, themed } from '@/inputs/slider/slider.styles';
import type { SliderTrackProps } from '@/inputs/slider/slider.types';
import { getMarkBox, getRailBox } from '@/inputs/slider/slider.utils';

/** The whole track, and over it the part up to the thumb, or between the two, in the primary colour; the step marks sit on both. */
export const SliderTrack = ({ to, from, marks, geometry: { look, span, inset, rtl }, theme, slots }: SliderTrackProps) => {
  const sheet = themed(theme);
  const box = getRailBox(look.trackHeight);
  const round = { borderRadius: box.borderRadius };
  const filled = useSpanStyle(to, {
    from,
    span,
    inset,
    rtl,
  });
  return (
    <View pointerEvents="none" style={[styles.rail, box]}>
      <View style={[styles.segment, styles.whole, round, sheet.inactive, slots?.track]} />
      <FeelView style={[styles.segment, round, sheet.fill, slots?.track, slots?.activeTrack, filled]} />
      {marks.map((mark) => (
        <View
          key={mark.key}
          style={[styles.mark, getMarkBox(mark.x, look.markSize, look.trackHeight), mark.active ? sheet.markOn : sheet.fill, slots?.mark]}
        />
      ))}
    </View>
  );
};
