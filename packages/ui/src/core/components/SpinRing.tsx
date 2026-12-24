import { FeelView } from '@/core/animation/feel';
import { useReducedMotion } from '@/core/animation/hooks/useReducedMotion';
import { useSpinStyle } from '@/core/animation/hooks/useSpinStyle';
import { View } from '@/core/primitives/View';
import { styles } from './components.styles';
import { SPIN_MS, spinDot, spinDots, spinRing } from './spin.utils';

const DOTS = [0, 1, 2];

interface SpinRingProps {
  /** In points. Default: 20 */
  size?: number;
  color: string;
  /** Turning. Default: true */
  active?: boolean;
  /** Drawn; it keeps its room either way. Default: while it's turning */
  shown?: boolean;
}

/** The library's one spinner: three quarters of a ring that turns, or three still dots when reducing motion. Purely a drawing; what's around it says it's busy. */
export const SpinRing = ({ size = 20, color, active = true, shown = active }: SpinRingProps) => {
  const reduced = useReducedMotion();
  const spin = useSpinStyle(active, SPIN_MS);
  if (reduced)
    return (
      <View aria-hidden style={[spinDots(size), !shown && styles.hidden]}>
        {DOTS.map((dot) => (
          <View key={dot} style={spinDot(size, color)} />
        ))}
      </View>
    );
  return <FeelView aria-hidden style={[spinRing(size, color), !shown && styles.hidden, spin]} />;
};
