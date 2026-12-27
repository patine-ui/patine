import type { ViewStyle } from 'react-native';

import { INK_CAPS_FROM } from '@/core/animation/animation.constants';
import { clamp } from '@/core/utils/track.utils';

/** How long the spinner's ring takes to end, in ms. `off` keeps its own time. */
export const SPIN_ENDS_MS = { off: undefined, closed: 300, drained: 110 } as const;

/** When there's nothing more to see of it, in ms: a closed ring stays, and a drained one lets its last dot fall to the middle. */
export const SPIN_GONE_MS = { closed: SPIN_ENDS_MS.closed, drained: 230 } as const;

/** The stroke as a share of the size, within these points: never thinner than one that shows its round ends. And how faint the orbit it leaves behind is. */
export const SPIN_LOOK = { strokeShare: 1 / 9, strokeMin: INK_CAPS_FROM, strokeMax: 6, restOpacity: 0.28 } as const;

/** Its size beside a label, in points. */
export const SPIN_SIZE = 20;

export const spinStroke = (size: number) => clamp(Math.round(size * SPIN_LOOK.strokeShare), SPIN_LOOK.strokeMin, SPIN_LOOK.strokeMax);

/** The still dots' row, as large as the ring, and one of them. */
export const spinDots = (size: number): ViewStyle => ({
  width: size,
  height: size,
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
});
export const spinDot = (size: number, color: string): ViewStyle => ({
  width: size / 4,
  height: size / 4,
  borderRadius: size / 8,
  backgroundColor: color,
});
