import type { ProgressLook } from './progress.types';

export const PROGRESS_LOOK: ProgressLook = { height: 8, fill: 'primary', track: 'fill' };

/** How much of the track the moving segment covers while indeterminate. */
export const INDETERMINATE_SHARE = 0.4;

/** How much of the ring the turning arc covers, and how long a turn takes, while indeterminate. */
export const CIRCLE_SHARE = 0.25;
export const CIRCLE_TURN_MS = 1000;
export const CIRCLE_SIZE = 48;

/** The room between a ring and the check drawn in it, on each side, in points. */
export const MARK_ROOM = 4;
