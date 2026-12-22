import { TIME_DISPLAY } from '@/pickers/time/time.constants';
import type { DurationDisplay, DurationUnit } from './duration.types';

export const DURATION_UNIT = {
  hours: 'hours',
  minutes: 'minutes',
  seconds: 'seconds',
} as const;

export const DURATION_UNITS: DurationUnit[] = [DURATION_UNIT.hours, DURATION_UNIT.minutes, DURATION_UNIT.seconds];

/** The narrowest a typed box gets on a small screen: two digits still fit. */
export const DURATION_FIELD_MIN_WIDTH = 56;

export const DEFAULT_DURATION_DISPLAY: DurationDisplay = TIME_DISPLAY.list;
