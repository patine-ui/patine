import { useCallback, useMemo } from 'react';

import { ARROW_FOCUS } from '@/core/a11y/keyboard.utils';
import { FeelView } from '@/core/animation/feel';
import { useDrawnLocale } from '@/core/hooks/useDrawnLocale';
import { View } from '@/core/primitives/View';
import { ThemeScope, useTheme } from '@/core/theme/ThemeProvider';
import { buildMonthGrid, formatMonthYear, getFirstDayOfWeek, getMonthNames, getWeekdayNames } from '@/core/utils/date.utils';
import { CALENDAR_MODE, CALENDAR_VIEW, DEFAULT_DAY_HEIGHT, WEEKDAY_FORMAT } from './calendar.constants';
import { styles, themed } from './calendar.styles';
import type { CalendarProps, DayState } from './calendar.types';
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
import { WeekdayRow } from './components/WeekdayRow';
import { WeekFold } from './components/WeekFold';
import { useCalendarSelection } from './hooks/useCalendarSelection';
import { useCalendarView } from './hooks/useCalendarView';
import { useMonthNavigation } from './hooks/useMonthNavigation';

export const Calendar = (props: CalendarProps) => {
  const {
    locale: localeProp,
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
    testID,
  } = props;
  const theme = useTheme(themeProp);
  const locale = useDrawnLocale(localeProp);
  const weekdayFormat = weekdayFormatProp ?? WEEKDAY_FORMAT.short;
  const firstDayOfWeek = props.firstDayOfWeek ?? getFirstDayOfWeek(locale);
  const today = useMemo(() => new Date(), []);

  const isDisabled = useCallback(
    (day: Date) => isDayDisabled(day, { minDate, maxDate, isDateDisabled, markedDates }),
    [isDateDisabled, markedDates, maxDate, minDate]
  );
  const { selection, select, selectRange } = useCalendarSelection(props, isDisabled);
  const range = props.mode === CALENDAR_MODE.range ? props : undefined;
  const { follow, folded } = useCalendarView();
  const followDate = selection.single ?? follow ?? selection.range.start;
  const nav = useMonthNavigation({
    anchor: getAnchorMonth(initialMonth, selection),
    followDate,
    minDate,
    maxDate,
    onMonthChange,
    spring: theme.motion.springs.snap,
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

  const drawDays = (shown: DayState[][]) => (
    <DayGrid
      label={title}
      multiple={selection.mode !== CALENDAR_MODE.single}
      minDate={minDate}
      maxDate={maxDate}
      onShowDate={nav.goToDate}
      weeks={shown}
      showOutsideDays={showOutsideDays}
      hasRangeEnd={hasRangeEnd(selection)}
      dayHeight={dayHeight}
      locale={locale}
      renderDay={renderDay}
      onDayPress={select}
      theme={theme}
      slots={slots}
    />
  );

  return (
    <ThemeScope theme={themeProp}>
      <View style={[themed(theme).container, style, slots?.container]} {...ARROW_FOCUS} testID={testID}>
        {range?.presets?.length ? (
          <RangePresets
            presets={range.presets}
            range={selection.range}
            rules={range}
            isDisabled={isDisabled}
            onSelect={selectRange}
            theme={themeProp}
            listProps={range.presetsProps}
          />
        ) : null}
        <CalendarHeader
          label={getHeaderLabel(view, month, title, locale)}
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
            label={getHeaderLabel(view, month, title, locale)}
            cells={getMonthCells(month, getMonthNames(locale, 'short'), minDate, maxDate)}
            height={quickGridHeight}
            onSelect={nav.pickMonth}
            theme={theme}
            slots={slots}
          />
        )}
        {view === CALENDAR_VIEW.years && (
          <QuickGrid
            label={getHeaderLabel(view, month, title, locale)}
            cells={getYearCells(month, getYearBounds(today, yearRange, minDate, maxDate), locale)}
            height={quickGridHeight}
            onSelect={nav.pickYear}
            theme={theme}
            slots={slots}
          />
        )}
        {view === CALENDAR_VIEW.days && (
          <View style={enableSwipe && styles.turnable} {...(enableSwipe ? nav.panHandlers : {})}>
            {/* Still while the days turn: the names are the same in every month. */}
            {showWeekdays ? <WeekdayRow weekdays={weekdays} theme={theme} slots={slots} /> : null}
            <FeelView style={nav.slideStyle}>
              {folded === undefined ? (
                drawDays(weeks)
              ) : (
                <WeekFold
                  folded={folded}
                  month={month}
                  day={followDate}
                  today={today}
                  firstDayOfWeek={firstDayOfWeek}
                  fixedWeeks={fixedWeeks}
                  rowHeight={dayHeight}
                  spring={theme.motion.springs.heavy}
                >
                  {(row) => drawDays(row === null ? weeks : weeks.slice(row, row + 1))}
                </WeekFold>
              )}
            </FeelView>
          </View>
        )}
      </View>
    </ThemeScope>
  );
};
