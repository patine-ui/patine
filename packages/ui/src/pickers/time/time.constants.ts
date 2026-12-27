import type { TimeDisplay } from './time.types';

export const SECONDS_PER_MINUTE = 60;
export const SECONDS_PER_HOUR = 3600;
export const NOON_SECONDS = 12 * SECONDS_PER_HOUR;
export const LAST_SECOND_OF_DAY = 24 * SECONDS_PER_HOUR - 1;
export const SECONDS_PER_DAY = 24 * SECONDS_PER_HOUR;

export const DEFAULT_TIME_SEPARATOR = ':';

export const TIME_FORMAT = {
  twelveHour: '12h',
  twentyFourHour: '24h',
  auto: 'auto',
} as const;

export const TIME_COLUMN = {
  period: 'period',
  hour: 'hour',
  minute: 'minute',
  second: 'second',
} as const;

export const TIME_DISPLAY = {
  wheel: 'wheel',
  list: 'list',
  dial: 'dial',
  /** Hour and minute fields to type into, without the dial */
  input: 'input',
} as const;

export const DEFAULT_TIME_DISPLAY: TimeDisplay = TIME_DISPLAY.list;

export const TIME_RANGE_END = {
  start: 'start',
  end: 'end',
} as const;

export const TIME_RANGE_SEPARATOR = ' – ';
/** After the end of a range that runs into the next day. */
export const NEXT_DAY_MARK = ' +1';
/** A new range without a `defaultValue` starts now and lasts this long. */
export const DEFAULT_RANGE_MINUTES = 60;

export const CLOCK_MODE = {
  hour: 'hour',
  minute: 'minute',
} as const;

/** What is small and pressed here gives a little, without lifting off its box. */
export const CELL_FEEL = { rise: 0, lift: 0.03, give: 0.06 } as const;

export const DIAL_SIZE = 256;
/** A number's circle, and the selector at the end of the hand. */
export const DIAL_NUMBER_SIZE = 44;
/** From the dial's center to the outer and (24h) inner ring of numbers. */
export const DIAL_OUTER_RADIUS = 104;
export const DIAL_INNER_RADIUS = 66;
export const DIAL_HAND_WIDTH = 2;
export const DIAL_CENTER_SIZE = 8;
export const DIAL_MINUTE_LABEL_STEP = 5;
export const DEGREES_PER_HOUR = 30;
export const DEGREES_PER_MINUTE = 6;
export const CLOCK_FIELD = { width: 88, height: 72, fontSize: 44 } as const;
export const CLOCK_PERIOD_WIDTH = 52;
export const ENTRY_ICON_SIZE = 22;
export const ENTRY_TOGGLE_SIZE = 44;

/** The time panel: columns of clickable hours, minutes and AM/PM. */
export const TIME_CELL_HEIGHT = 44;
export const TIME_COLUMN_WIDTH = 56;
export const DEFAULT_PANEL_ROWS = 7;
