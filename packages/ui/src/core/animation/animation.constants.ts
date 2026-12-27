import { Easing } from 'react-native';

import { IS_WEB } from '@/core/core.constants';

/** react-native-web has no native animated module. Layout props (height) never run on it, whatever the platform. */
export const USE_NATIVE_DRIVER = !IS_WEB;

/**
 * The library's durations, in ms. `instant`: a press answering the finger. `fast`: small state changes, a hover tint, a
 * checkmark. `base`: moves and overlays, the default of the theme's `animation.duration`, which components follow.
 */
export const DURATION = { instant: 100, fast: 160, base: 240 } as const;

/** Moves and resizes on screen (a thumb sliding, content folding): starts gently and settles softly, so no frame jumps. Material's standard curve. */
export const STANDARD_CURVE = [0.2, 0, 0, 1] as const;
export const EASE_STANDARD = Easing.bezier(...STANDARD_CURVE);
/** Things arriving, or let go by a finger, decelerate into place. */
export const EASE_OUT = Easing.out(Easing.cubic);
/** Things leaving speed up as they go, without the slow start of a cubic ease-in that reads as lag. */
export const LEAVE_CURVE = [0.4, 0, 1, 1] as const;
export const EASE_IN = Easing.bezier(...LEAVE_CURVE);
/** An orbit closing: it surges at once, then slows into the join. */
export const CLOSE_CURVE = [0.3, 0.7, 0.2, 1] as const;

/**
 * The library's springs, at mass 1. `snap`: small and immediate, a press letting go. `glide`: whatever a finger let go of
 * (a sheet, a drawer, a row); the default. `settle`: slow and with no overshoot, for large or quiet moves. `pop`: a visible bounce.
 */
export const SPRING = {
  snap: { stiffness: 1000, damping: 54 },
  glide: { stiffness: 320, damping: 32 },
  settle: { stiffness: 160, damping: 25 },
  pop: { stiffness: 400, damping: 28 },
} as const;

/** The theme's default `motion.springs`: what a component feels like to touch. Read them from the theme, so an app can retune them. */
export const SIGNATURE_SPRINGS = {
  snap: { mass: 1, stiffness: 420, damping: 34 },
  bounce: { mass: 1, stiffness: 260, damping: 18 },
  heavy: { mass: 1.2, stiffness: 150, damping: 20 },
} as const;

/** How a pressable answers: it rises this many points and grows this much under a mouse, and gives this much while held. */
export const PRESS_FEEL = { rise: 2, lift: 0.015, give: 0.035 } as const;

/** A row or a wide heading in a list: the tint answers the mouse, and it only gives under a press, since rising would open a gap in the list. */
export const ROW_FEEL = { rise: 0, lift: 0, give: 0.015 } as const;

/**
 * A row a hand can take hold of gives where it's pressed: this many points off its width and height, never a share, so a tall row
 * or a tablet's wide one isn't crushed. `slop`: how far a mouse goes before it's a drag. `hold`: how long a finger waits, in ms.
 */
export const SOFT = { giveX: 6, giveY: 5, slop: 4, hold: 220 } as const;

/** The spring iOS moves its own keyboard on, so what rides on it arrives with it. */
export const KEYBOARD_SPRING = { mass: 3, stiffness: 1000, damping: 500 } as const;

/** A loading placeholder's breathing: how far it dims, and one dim-and-back in ms. */
export const PULSE = { min: 0.45, period: 1600 } as const;

/** A text caret's on and off time, in ms. */
export const BLINK_MS = 500;

/** One lap of the ink a wait is drawn with, in ms: see `orbit.utils.ts`. */
export const ORBIT_MS = 1200;

/** Ink this thick, in points, has round ends; on a thinner one nobody would see them. */
export const INK_CAPS_FROM = 3;

/** How long ink takes to join the shared clock again from wherever it stood, in ms. */
export const REJOIN_MS = 280;

/** How long the `heavy` spring takes to look landed. */
export const ARRIVED_MS = 320;

/** The knock a shake starts with, in points per ms. */
export const SHAKE_SPEED = 0.35;
