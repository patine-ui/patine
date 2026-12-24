import { DURATION } from '@/core/animation/animation.constants';
import { FeelView } from '@/core/animation/feel';
import { useEaseTo } from '@/core/animation/hooks/useEaseTo';
import { useGlowStyle } from '@/core/animation/hooks/useGlowStyle';
import { useInkRing } from '@/core/animation/hooks/useInkRing';
import { useReducedMotion } from '@/core/animation/hooks/useReducedMotion';
import { View } from '@/core/primitives/View';
import { useTheme } from '@/core/theme/ThemeProvider';
import { styles } from './components.styles';
import { InkRing } from './InkRing';
import { ringShape } from './ring.utils';
import { SPIN_ENDS_MS, SPIN_LOOK, SPIN_SIZE, spinDot, spinDots, spinStroke } from './spin.utils';

const DOTS = [0, 1, 2];

/** The trail is drawn in first, in ms. */
const REST_AFTER_MS = 120;

interface SpinRingProps {
  /** In points. Default: 20 */
  size?: number;
  color: string;
  /** Running. Default: true */
  active?: boolean;
  /** How it goes when it stops: its trail drawn in, or, at the end of the work, run round to a full ring or drained at once. Default: 'off' */
  ending?: keyof typeof SPIN_ENDS_MS;
  /** Leaves its empty orbit there while it's stopped; it keeps its room either way. Default: false */
  shown?: boolean;
}

/** What waits in its place when reducing motion: three still dots, since a still ring reads as a frozen one. */
export const SpinDots = ({ size, color, hidden = false }: { size: number; color: string; hidden?: boolean }) => (
  <View aria-hidden style={[spinDots(size), hidden && styles.hidden]}>
    {DOTS.map((dot) => (
      <View key={dot} style={spinDot(size, color)} />
    ))}
  </View>
);

/** The orbit with nothing on it. */
const Rest = ({ on, size, color }: { on: boolean; size: number; color: string }) => {
  const fade = useGlowStyle(useEaseTo(on ? 1 : 0, DURATION.fast, on ? REST_AFTER_MS : 0), { to: SPIN_LOOK.restOpacity });
  return <FeelView aria-hidden style={[styles.inkCap, ringShape(size, spinStroke(size), color).ring, fade]} />;
};

/**
 * The library's one spinner: a dot of ink that gets going, slow over the top and fast through the bottom, with a trail as long as it
 * is fast, and draws it back in to stop. Three still dots when reducing motion. Purely a drawing; what's around it says it's busy.
 */
export const SpinRing = ({ size = SPIN_SIZE, color, active = true, ending = 'off', shown = false }: SpinRingProps) => {
  const reduced = useReducedMotion();
  const { springs } = useTheme().motion;
  const stroke = spinStroke(size);
  const ring = useInkRing(reduced ? 'off' : active ? 'orbit' : ending, {
    size,
    stroke,
    springs,
    dissolves: shown,
    duration: SPIN_ENDS_MS[ending],
  });
  if (reduced) return <SpinDots size={size} color={color} hidden={!active && !shown} />;
  return (
    <>
      {shown ? <Rest on={!active} size={size} color={color} /> : null}
      <InkRing ring={ring} size={size} stroke={stroke} color={color} />
    </>
  );
};
