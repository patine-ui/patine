import type { SortableLook } from './sortable.types';

export const SORT_ACTIVATION = {
  longPress: 'longPress',
  handle: 'handle',
} as const;

/** Hold this long (ms) to lift a row: iOS and Android's long-press time. */
export const LIFT_DELAY_MS = 350;

/** Auto-scroll: how near the edge (pt) it starts, and its top speed (pt per frame). */
export const AUTO_SCROLL = { edge: 64, speed: 14 } as const;

/** Custom screen-reader actions on each row. */
export const MOVE_ACTION = { up: 'moveUp', down: 'moveDown' } as const;

/** The lifted row: a card-like shadow, a touch larger. */
export const SORTABLE_LOOK: SortableLook = { shadow: 'lg', scale: 1.02, fill: 'background' };
