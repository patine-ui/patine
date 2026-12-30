import { useCallback, useMemo } from 'react';

import { useDrawnLocale } from '@/core/hooks/useDrawnLocale';
import { useTheme } from '@/core/theme/ThemeProvider';
import { getFirstDayOfWeek, getWeekdayNames } from '@/core/utils/date.utils';
import { WEEKDAY_FORMAT } from '@/pickers/calendar/calendar.constants';
import type { WeekStripProps } from '@/pickers/calendar/calendar.types';
import { isDayDisabled, orderWeekdays } from '@/pickers/calendar/calendar.utils';
import { useCalendarSelection } from './useCalendarSelection';

/** What a one-day calendar sets up before it draws: the theme, the selected day, the disabled days and the weekday names. */
export const useDayCalendar = ({
  value,
  defaultValue,
  onValueChange,
  locale: localeProp,
  minDate,
  maxDate,
  isDateDisabled,
  markedDates,
  firstDayOfWeek: firstDayOfWeekProp,
  weekdayFormat: weekdayFormatProp,
  theme: themeProp,
}: WeekStripProps) => {
  const theme = useTheme(themeProp);
  const locale = useDrawnLocale(localeProp);
  const weekdayFormat = weekdayFormatProp ?? WEEKDAY_FORMAT.short;
  const firstDayOfWeek = firstDayOfWeekProp ?? getFirstDayOfWeek(locale);
  const today = useMemo(() => new Date(), []);
  const isDisabled = useCallback(
    (day: Date) => isDayDisabled(day, { minDate, maxDate, isDateDisabled, markedDates }),
    [isDateDisabled, markedDates, maxDate, minDate]
  );
  const { selection, select } = useCalendarSelection({ value, defaultValue, onValueChange }, isDisabled);
  const weekdays = useMemo(
    () => orderWeekdays(getWeekdayNames(locale, weekdayFormat), firstDayOfWeek),
    [firstDayOfWeek, locale, weekdayFormat]
  );
  return {
    theme,
    locale,
    firstDayOfWeek,
    today,
    isDisabled,
    selection,
    select,
    weekdays,
  };
};
