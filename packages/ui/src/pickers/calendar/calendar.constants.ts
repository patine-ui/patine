import type { ArrowDirection, CalendarView, DateRange } from './calendar.types';

export const DAY_MS = 86_400_000;

export const EMPTY_RANGE: DateRange = { start: null, end: null };

export const CALENDAR_MODE = {
  single: 'single',
  range: 'range',
  multiple: 'multiple',
  ranges: 'ranges',
} as const;

export const CALENDAR_VIEW = {
  days: 'days',
  months: 'months',
  years: 'years',
} as const;

/** Tapping the title cycles days → months → years → days. */
export const NEXT_VIEW: Record<CalendarView, CalendarView> = {
  days: CALENDAR_VIEW.months,
  months: CALENDAR_VIEW.years,
  years: CALENDAR_VIEW.days,
};

export const WEEKDAY_FORMAT = {
  short: 'short',
  narrow: 'narrow',
} as const;

export const DEFAULT_DAY_HEIGHT = 44;
/** The day circle never grows past this, however tall the cell. */
export const MAX_DAY_SIZE = 40;
/** Of its cell's width, at most, so side-by-side days keep a gap in a narrow calendar. */
export const DAY_MAX_WIDTH = '90%';
/** A day gives under a press; its marker does the rest. */
export const DAY_FEEL = { rise: 0, lift: 0.06, give: 0.08 } as const;
export const WEEKDAY_ROW_HEIGHT = 28;
export const MAX_MARKING_DOTS = 3;

export const YEARS_PER_PAGE = 12;
export const DAYS_PER_WEEK = 7;

/** How far a drag has to open or fold the month, as a fraction of the way, to carry on when let go. */
export const EXPAND_DRAG_COMMIT = 0.15;

export const QUICK_GRID_COLUMNS = 3;
/** Year grid bounds when neither yearRange nor min/max dates are given. */
export const DEFAULT_YEAR_SPAN = 100;

export const ARROW_DIRECTION = {
  prev: 'prev',
  next: 'next',
} as const;

export const ARROW_DIRECTIONS: readonly ArrowDirection[] = [ARROW_DIRECTION.prev, ARROW_DIRECTION.next];
