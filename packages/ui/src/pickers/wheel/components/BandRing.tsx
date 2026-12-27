import { View } from '@/core/primitives/View';
import { styles, themed } from '@/pickers/wheel/wheel.styles';
import type { WheelIndicatorProps } from '@/pickers/wheel/wheel.types';
import { getItemHeight } from '@/pickers/wheel/wheel.utils';

/** A ring around the chosen row: the wheel has the keyboard, or is being typed into. */
export const BandRing = ({ itemHeight, theme }: Pick<WheelIndicatorProps, 'itemHeight' | 'theme'>) => (
  <View pointerEvents="none" style={styles.centerOverlay}>
    <View style={[styles.bandRing, getItemHeight(itemHeight), themed(theme).bandRing]} />
  </View>
);
