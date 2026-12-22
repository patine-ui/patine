import { useCallback, useMemo } from 'react';

import { ARROW_FOCUS } from '@/core/a11y/keyboard.utils';
import { AnimatedView, View } from '@/core/primitives/View';
import { ThemeScope, useComponentTheme } from '@/core/theme/ThemeProvider';
import { buildMonthGrid, formatMonthYear, getFirstDayOfWeek, getMonthNames, getWeekdayNames } from '@/core/utils/date.utils';
import { CALENDAR_DESIGN, CALENDAR_MODE, CALENDAR_VIEW, DEFAULT_DAY_HEIGHT } from './calendar.constants';
import { themed } from './calendar.styles';
import type { CalendarProps } from './calendar.types';
import {
  getAnchorMonth,
  getHeaderLabel,
  getMonthCells,
  getQuickGridHeight,
  getWeekStates,
  getYearBounds,
  getYearCells,
  hasRangeEnd,
  isDayDisabled,
  orderWeekdays,
} from './calendar.utils';
import { CalendarHeader } from './components/CalendarHeader';
import { DayGrid } from './components/DayGrid';
import { QuickGrid } from './components/QuickGrid';
import { RangePresets } from './components/RangePresets';
import { useCalendarSelection } from './hooks/useCalendarSelection';
import { useMonthNavigation } from './hooks/useMonthNavigation';

export const Calendar = (props: CalendarProps) => {
  const {
    locale,
    minDate,
    maxDate,
    isDateDisabled,
    markedDates,
    initialMonth,
    onMonthChange,
    showOutsideDays = true,
    fixedWeeks = true,
    enableSwipe = true,
    enableQuickJump = true,
    weekdayFormat: weekdayFormatProp,
    showWeekdays = true,
    formatTitle,
    renderDay,
    renderArrow,
    yearRange,
    dayHeight = DEFAULT_DAY_HEIGHT,
    style,
    styles: slots,
    theme: themeProp,
    design,
    testID,
  } = props;
  const { theme, themeOverride } = useComponentTheme(themeProp, design);
  const weekdayFormat = weekdayFormatProp ?? CALENDAR_DESIGN[theme.design].weekdayFormat;
  const firstDayOfWeek = props.firstDayOfWeek ?? getFirstDayOfWeek(locale);
  const today = useMemo(() => new Date(), []);

  const isDisabled = useCallback(
    (day: Date) => isDayDisabled(day, { minDate, maxDate, isDateDisabled, markedDates }),
    [isDateDisabled, markedDates, maxDate, minDate]
  );
  const { selection, select, selectRange } = useCalendarSelection(props, isDisabled);
  const range = props.mode === CALENDAR_MODE.range ? props : undefined;
  const nav = useMonthNavigation({
    anchor: getAnchorMonth(initialMonth, selection),
    followDate: selection.single ?? selection.range.start,
    minDate,
    maxDate,
    onMonthChange,
    animationDuration: theme.animation.duration,
  });
  const { month, view } = nav;

  const weeks = useMemo(
    () =>
      getWeekStates(buildMonthGrid(month.getFullYear(), month.getMonth(), firstDayOfWeek, fixedWeeks), {
        month,
        today,
        selection,
        isDisabled,
        markedDates,
      }),
    [firstDayOfWeek, fixedWeeks, isDisabled, markedDates, month, selection, today]
  );
  const weekdays = useMemo(
    () => orderWeekdays(getWeekdayNames(locale, weekdayFormat), firstDayOfWeek),
    [firstDayOfWeek, locale, weekdayFormat]
  );

  const title = formatTitle ? formatTitle(month, locale) : formatMonthYear(month, locale);
  const quickGridHeight = getQuickGridHeight(dayHeight, fixedWeeks, showWeekdays);

  return (
    <ThemeScope theme={themeOverride}>
      <View style={[themed(theme).container, style, slots?.container]} {...ARROW_FOCUS} testID={testID}>
        {range?.presets?.length ? (
          <RangePresets
            presets={range.presets}
            range={selection.range}
            rules={range}
            isDisabled={isDisabled}
            onSelect={selectRange}
            theme={themeOverride}
            listProps={range.presetsProps}
          />
        ) : null}
        <CalendarHeader
          label={getHeaderLabel(view, month, title)}
          spokenLabel={title}
          view={view}
          enableQuickJump={enableQuickJump}
          isArrowDisabled={nav.isArrowDisabled}
          onTitlePress={nav.cycleView}
          onArrowPress={nav.onArrowPress}
          renderArrow={renderArrow}
          theme={theme}
          slots={slots}
        />
        {view === CALENDAR_VIEW.months && (
          <QuickGrid
            label={getHeaderLabel(view, month, title)}
            cells={getMonthCells(month, getMonthNames(locale, 'short'), minDate, maxDate)}
            height={quickGridHeight}
            onSelect={nav.pickMonth}
            theme={theme}
            slots={slots}
          />
        )}
        {view === CALENDAR_VIEW.years && (
          <QuickGrid
            label={getHeaderLabel(view, month, title)}
            cells={getYearCells(month, getYearBounds(today, yearRange, minDate, maxDate))}
            height={quickGridHeight}
            onSelect={nav.pickYear}
            theme={theme}
            slots={slots}
          />
        )}
        {view === CALENDAR_VIEW.days && (
          <AnimatedView style={nav.slideStyle} {...(enableSwipe ? nav.panHandlers : {})}>
            <DayGrid
              label={title}
              multiple={selection.mode !== CALENDAR_MODE.single}
              minDate={minDate}
              maxDate={maxDate}
              onShowDate={nav.goToDate}
              weeks={weeks}
              weekdays={weekdays}
              showWeekdays={showWeekdays}
              showOutsideDays={showOutsideDays}
              hasRangeEnd={hasRangeEnd(selection)}
              dayHeight={dayHeight}
              locale={locale}
              renderDay={renderDay}
              onDayPress={select}
              theme={theme}
              slots={slots}
            />
          </AnimatedView>
        )}
      </View>
    </ThemeScope>
  );
};
