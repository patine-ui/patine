import type { StyleProp, ViewStyle } from 'react-native';

import { INK_CAPS_FROM } from '@/core/animation/animation.constants';
import type { InkRing as InkRingMotion } from '@/core/animation/animation.types';
import { FeelView } from '@/core/animation/feel';
import { useInkCapStyles } from '@/core/animation/hooks/useInkCapStyles';
import { cs } from '@/core/core.styles';
import { View } from '@/core/primitives/View';
import { styles } from './components.styles';
import { ringCap, ringShape } from './ring.utils';

interface InkRingProps {
  /** From `useInkRing` */
  ring: InkRingMotion;
  /** Across, in points */
  size: number;
  stroke: number;
  color: string;
  style?: StyleProp<ViewStyle>;
}

const Caps = ({ ring, size, stroke, color }: Omit<InkRingProps, 'style'>) => {
  const { head, tail } = useInkCapStyles(ring, (size - stroke) / 2);
  return (
    <>
      <FeelView style={[styles.inkCap, ringCap(size, stroke, color, 'top'), tail]} />
      <FeelView style={[styles.inkCap, ringCap(size, stroke, color, 'middle'), head]} />
    </>
  );
};

/** A stroke of ink on an orbit, drawn with views: two half circles, each turning behind its own half, and round ends once it's thick enough to show them. */
export const InkRing = ({ ring, size, stroke, color, style }: InkRingProps) => {
  const shape = ringShape(size, stroke, color);
  return (
    <FeelView aria-hidden pointerEvents="none" style={[cs.ltr, shape.box, style, ring.rotor]}>
      <View style={[styles.inkHalf, shape.right]}>
        <FeelView style={[styles.inkArc, shape.rightArc, ring.right]} />
      </View>
      <View style={[styles.inkHalf, shape.left]}>
        <FeelView style={[styles.inkArc, shape.leftArc, ring.left]} />
      </View>
      {stroke >= INK_CAPS_FROM ? <Caps ring={ring} size={size} stroke={stroke} color={color} /> : null}
    </FeelView>
  );
};
