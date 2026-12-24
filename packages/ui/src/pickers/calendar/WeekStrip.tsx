import { useMemo } from 'react';

import { ARROW_FOCUS } from '@/core/a11y/keyboard.utils';
import { FeelView } from '@/core/animation/feel';
import { View } from '@/core/primitives/View';
import { formatMonthYear } from '@/core/utils/date.utils';
import { CALENDAR_VIEW, DEFAULT_DAY_HEIGHT } from './calendar.constants';
import { styles, themed } from './calendar.styles';
import type { WeekStripProps } from './calendar.types';
import { getStripWeek, getWeekMonth } from './calendar.utils';
import { CalendarHeader } from './components/CalendarHeader';
import { DayGrid } from './components/DayGrid';
import { WeekdayRow } from './components/WeekdayRow';
import { useDayCalendar } from './hooks/useDayCalendar';
import { useWeekNavigation } from './hooks/useWeekNavigation';

const noop = () => {};

/** One week of days to pick from, under its month, with arrows and a swipe to the next or previous week. */
export const WeekStrip = (props: WeekStripProps) => {
  const {
    locale,
    minDate,
    maxDate,
    markedDates,
    initialWeek,
    onWeekChange,
    showHeader = true,
    enableSwipe = true,
    showWeekdays = true,
    formatTitle,
    renderDay,
    renderArrow,
    dayHeight = DEFAULT_DAY_HEIGHT,
    style,
    styles: slots,
    testID,
  } = props;
  const { theme, firstDayOfWeek, today, isDisabled, selection, select, weekdays } = useDayCalendar(props);
  const nav = useWeekNavigation({
    anchor: initialWeek ?? selection.single ?? today,
    firstDayOfWeek,
    followDate: selection.single,
    minDate,
    maxDate,
    onWeekChange,
    spring: theme.motion.springs.snap,
  });

  const week = useMemo(
    () => [getStripWeek(nav.weekStart, { today, selection, isDisabled, markedDates })],
    [isDisabled, markedDates, nav.weekStart, selection, today]
  );
  const title = formatTitle ? formatTitle(nav.weekStart, locale) : formatMonthYear(getWeekMonth(nav.weekStart), locale);

  return (
    <View style={[themed(theme).container, style, slots?.container]} {...ARROW_FOCUS} testID={testID}>
      {showHeader ? (
        <CalendarHeader
          label={title}
          spokenLabel={title}
          view={CALENDAR_VIEW.days}
          enableQuickJump={false}
          isArrowDisabled={nav.isArrowDisabled}
          onTitlePress={noop}
          onArrowPress={nav.onArrowPress}
          renderArrow={renderArrow}
          theme={theme}
          slots={slots}
        />
      ) : null}
      <View style={enableSwipe && styles.turnable} {...(enableSwipe ? nav.panHandlers : {})}>
        {/* Still while the days turn: the names are the same in every week. */}
        {showWeekdays ? <WeekdayRow weekdays={weekdays} theme={theme} slots={slots} /> : null}
        <FeelView style={nav.slideStyle}>
          <DayGrid
            label={title}
            minDate={minDate}
            maxDate={maxDate}
            onShowDate={nav.goToDate}
            weeks={week}
            showOutsideDays
            hasRangeEnd={false}
            dayHeight={dayHeight}
            locale={locale}
            renderDay={renderDay}
            onDayPress={select}
            theme={theme}
            slots={slots}
          />
        </FeelView>
      </View>
    </View>
  );
};
