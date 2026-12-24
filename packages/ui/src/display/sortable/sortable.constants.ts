export const SORT_ACTIVATION = {
  longPress: 'longPress',
  handle: 'handle',
} as const;

export const SORT_VARIANT = {
  outline: 'outline',
  plain: 'plain',
} as const;

/** Custom screen-reader actions on each row. */
export const MOVE_ACTION = { up: 'moveUp', down: 'moveDown' } as const;

/** The grip, in points: its dots, how far one is below the next, and the chevrons that say where a row held by keys can go. */
export const GRIP_LOOK = { dot: 3.5, step: 7.25, chevron: 7, stroke: 1.75, away: 3 } as const;
