import { StyleSheet } from 'react-native';

import { DEFAULT_DAY_HEIGHT } from '@/pickers/calendar/calendar.constants';

/** Days listed either side of today in the day wheel when no min/max date is given. */
export const DEFAULT_DAY_SPAN = 365;

/** Shares of the wheels beside an hour's 1: a 320pt phone has room for a whole "dom., 28 de mar.", or "mié 30 de dic" and "p.m.". */
export const DAY_COLUMN_FLEX = 4.5;
export const PERIOD_COLUMN_FLEX = 1.5;

export const CALENDAR_TIME_VISIBLE_ITEMS = 3;
/** Rows of the time beside a calendar: about the calendar's height. */
export const BESIDE_TIME_ROWS = 7;
/** Rows of the time panel under a calendar. */
export const BELOW_PANEL_ROWS = 5;

export const TIME_POSITION = {
  beside: 'beside',
  below: 'below',
} as const;

/** The calendar's width with the time beside it: square days at the calendar's default day height. */
export const BESIDE_CALENDAR_WIDTH = 7 * DEFAULT_DAY_HEIGHT;
/** Padding and border of the card that holds the calendar and the time beside it. */
export const BESIDE_PADDING = 8;
export const BESIDE_BORDER = StyleSheet.hairlineWidth;

export const DAY_LABEL_FORMAT: Intl.DateTimeFormatOptions = { weekday: 'short', month: 'short', day: 'numeric' };
