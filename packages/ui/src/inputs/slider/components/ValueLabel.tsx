import { FeelView } from '@/core/animation/feel';
import { useRideStyle } from '@/core/animation/hooks/useRideStyle';
import { Text } from '@/core/primitives/Text';
import { View } from '@/core/primitives/View';
import { styles, themed } from '@/inputs/slider/slider.styles';
import type { ValueLabelProps } from '@/inputs/slider/slider.types';
import { getValueLabelPlace } from '@/inputs/slider/slider.utils';

/** The value bubble over a thumb. */
export const ValueLabel = ({ thumb, geometry: { look, span, inset, rtl }, theme, slots }: ValueLabelProps) => {
  const ride = useRideStyle(thumb.at, { span, rtl });
  return (
    <FeelView pointerEvents="none" style={[styles.valueLabelBox, getValueLabelPlace(inset, look.thumbHeight), ride]}>
      <View style={[styles.valueLabel, themed(theme).valueLabel, slots?.valueLabel]}>
        <Text size="sm" color="background" style={slots?.valueLabelText}>
          {thumb.valueText}
        </Text>
      </View>
    </FeelView>
  );
};
