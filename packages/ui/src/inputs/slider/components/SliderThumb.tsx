import { View } from '@/core/primitives/View';
import { styles, themed } from '@/inputs/slider/slider.styles';
import type { SliderThumbProps } from '@/inputs/slider/slider.types';
import { getThumbBox } from '@/inputs/slider/slider.utils';

/** A solid dot centred on its value. It takes keys and screen-reader steps; touches go to the track under it. */
export const SliderThumb = ({ thumb, look, theme, slots, testID }: SliderThumbProps) => (
  <View
    pointerEvents="none"
    style={[styles.thumb, themed(theme).fill, getThumbBox(thumb.x, thumb.width, look.thumbHeight), slots?.thumb]}
    {...thumb.adjustable}
    testID={testID}
  />
);
