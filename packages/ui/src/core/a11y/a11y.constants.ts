import type { ValueOf } from '@/core/core.types';

/** The keyboard focus ring drawn by `focusRing`. */
export const FOCUS_RING = { width: 2, offset: 2 } as const;

/** Smallest touch area on phones (Apple HIG 44pt, Android 48dp rounds to it with spacing). */
export const MIN_TOUCH_TARGET = 44;

/** The largest the user's font size setting grows text, so fixed-height controls (44pt rows, buttons) don't clip it. */
export const MAX_FONT_SCALE = 1.6;

/** Opacity of a disabled control. */
export const DISABLED_OPACITY = 0.5;

/** `KeyboardEvent.key` values the pickers answer, on the web and on hardware keyboards. */
export const KEY = {
  up: 'ArrowUp',
  down: 'ArrowDown',
  left: 'ArrowLeft',
  right: 'ArrowRight',
  home: 'Home',
  end: 'End',
  pageUp: 'PageUp',
  pageDown: 'PageDown',
  enter: 'Enter',
  escape: 'Escape',
} as const;

/** The screen-reader actions of an adjustable control, a slider or a wheel. */
export const A11Y_ACTION = {
  increment: 'increment',
  decrement: 'decrement',
} as const;

export const ADJUSTABLE_ACTIONS = [{ name: A11Y_ACTION.increment }, { name: A11Y_ACTION.decrement }];

export const DIRECTION = {
  up: 'up',
  down: 'down',
  left: 'left',
  right: 'right',
} as const;

/** Which arrow keys move through a group of choices: the ones along it, or all four. */
export const ROVING_AXIS = {
  horizontal: 'horizontal',
  vertical: 'vertical',
  both: 'both',
} as const;

/** Which cell of a grid Tab stops at before focus has been in it: the highest. A day of another month never is. */
export const GRID_RANK = {
  outside: -2,
  dimmed: -1,
  plain: 0,
  today: 1,
  selected: 2,
} as const;

export const ARROW_DIRECTION: Record<string, ValueOf<typeof DIRECTION>> = {
  [KEY.up]: DIRECTION.up,
  [KEY.down]: DIRECTION.down,
  [KEY.left]: DIRECTION.left,
  [KEY.right]: DIRECTION.right,
};

/** What arrow-key focus moves to: what Tab stops at, text fields included. */
export const FOCUS_TARGETS = '[tabindex="0"], :is(input, textarea):not([disabled], [tabindex="-1"])';

/** What focus lands on when a list opens: the current choice, when it has one. */
export const SELECTED_TARGET = '[aria-selected="true"][tabindex="0"]';

/** Letters typed within this many ms of each other are one word, as in a native menu. */
export const TYPEAHEAD_MS = 700;

/** The DOM's `Node.DOCUMENT_POSITION_FOLLOWING`. */
export const FOLLOWING = 4;

/** Buttons already answer Space in React Native Web, and links never do: there Space scrolls the page. */
export const NO_SPACE_ROLES = ['button', 'link'];

export const TEXT_FIELD_TAGS = ['INPUT', 'TEXTAREA'];

/** How far (px) a box may overlap the one focus leaves and still count as lying that way. */
export const EDGE_TOLERANCE = 1;

/** A step across counts double a step along, so moving down keeps to the column and moving right to the row. */
export const CROSS_WEIGHT = 2;
