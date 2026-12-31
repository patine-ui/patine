import type { DatePart } from './date.types';

export const DATE_PART = {
  day: 'day',
  month: 'month',
  year: 'year',
} as const;

export const MONTH_FORMAT = {
  long: 'long',
  short: 'short',
  numeric: 'numeric',
} as const;

export const FALLBACK_DATE_ORDER: DatePart[] = [DATE_PART.month, DATE_PART.day, DATE_PART.year];

/** Formatted to read a locale's day/month/year order; day 23 can't be mistaken for a month. */
export const ORDER_PROBE_DATE = new Date(2021, 10, 23);

export const COLUMN_FLEX = { day: 0.8, longMonth: 1.6, month: 1, year: 1 } as const;

export const VALUE_RANGE_SEPARATOR = ' – ';
export const VALUE_LIST_SEPARATOR = ', ';

/** What a typed text comes to. */
export const TYPED_STATE = {
  empty: 'empty',
  /** Not a whole date yet */
  partial: 'partial',
  /** Whole, and no such date or not one that can be chosen */
  problem: 'problem',
  value: 'value',
} as const;

/** A date is typed with all its digits: 01/08/2027. */
export const PART_DIGITS = { day: 2, month: 2, year: 4 } as const;

/** The largest digit a day or a month of two digits starts with: an 8 typed for a month can only be 08. */
export const LARGEST_FIRST_DIGIT = { day: 3, month: 1, year: 9 } as const;

/** With no `maxDate`, a year of two digits is at most this many years ahead: 27 is 2027 and 85 is 1985. */
export const SHORT_YEAR_AHEAD = 20;

/** A date before it was most likely not finished, and calendars before it differ. */
export const FIRST_TYPED_YEAR = 1000;

/** This century's years as the locale's own calendar counts them, by language: 1405 in Persian and 2570 in Thai are 2026 and 2027. */
export const OWN_YEARS: Record<string, readonly [number, number]> = { fa: [1300, 1499], th: [2400, 2699] };

/** Where a date is typed: in the field itself, in its stand-in over it while the calendar is open, or at the head of a sheet. */
export const TYPED_PLACE = { field: 'field', over: 'over', sheet: 'sheet' } as const;

/** What gets the focus as the calendar opens from a field that is typed in. */
export const TYPED_ENTRY = {
  /** The text, for a mouse */
  caret: 'caret',
  /** The chosen day, for the keyboard, the calendar's button and a finger, which would bring up a phone's keyboard over the calendar */
  days: 'days',
} as const;

/** Text that keeps its room and is drawn by what is over or under it. */
export const UNSEEN_TEXT = { color: 'transparent' } as const;

/** The input under the date in words. Never 0: iOS sends such a view no touches, and screen readers leave it out. */
export const LEAST_SEEN = 0.02;
