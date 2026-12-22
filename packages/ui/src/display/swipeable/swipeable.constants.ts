import type { SwipeLook } from './swipeable.types';

export const SWIPE_SIDE = {
  leading: 'leading',
  trailing: 'trailing',
} as const;

/** A swipe past this share of the row's width runs the outermost action, with `fullSwipe`. */
export const FULL_SWIPE_SHARE = 0.6;

/** A flick at least this fast (pt/ms) opens or closes whatever the distance. */
export const FLICK_VELOCITY = 0.3;

export const SWIPE_LOOK: SwipeLook = { actionWidth: 80, labelSize: 'sm', neutral: 'textSecondary', resistance: 0.35 };
