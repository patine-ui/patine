import { GRID_ROLE } from '@/core/a11y/grid.utils';
import { GridMarker } from '@/core/components/GridMarker';
import { IS_WEB } from '@/core/core.constants';
import { View } from '@/core/primitives/View';
import { toDateKey } from '@/core/utils/date.utils';
import { DAYS_PER_WEEK } from '@/pickers/calendar/calendar.constants';
import { styles, themed } from '@/pickers/calendar/calendar.styles';
import type { DayGridProps } from '@/pickers/calendar/calendar.types';
import { getDayBox, getDaySize, getWeekBands } from '@/pickers/calendar/calendar.utils';
import { useDayFocus } from '@/pickers/calendar/hooks/useDayFocus';
import { DayCell } from './DayCell';
import { RangeBand } from './RangeBand';
import { WeekdayRow } from './WeekdayRow';

export const DayGrid = (props: DayGridProps) => {
  const { label, multiple, weeks, weekdays, showWeekdays, showOutsideDays, hasRangeEnd, dayHeight, locale, renderDay, theme, slots } =
    props;
  const { grid, onSelect, keys } = useDayFocus(props);
  const days = weeks.flat();
  // One day is chosen at a time: a single marker behind it glides to the next.
  const marked = !multiple && !renderDay;
  const at = days.findIndex((day) => day.selected && (showOutsideDays || !day.outside));
  return (
    <>
      {showWeekdays && <WeekdayRow weekdays={weekdays} theme={theme} slots={slots} />}
      <View
        role={GRID_ROLE.grid}
        aria-label={IS_WEB ? label : undefined}
        aria-multiselectable={IS_WEB && multiple ? true : undefined}
        {...keys}
      >
        {marked && at >= 0 ? (
          // Another month's or week's days start with another marker, instead of gliding there from this one's.
          <GridMarker key={toDateKey(days[0]?.date ?? new Date())} index={at} columns={DAYS_PER_WEEK} rows={weeks.length}>
            <View
              style={[
                styles.dayInner,
                getDayBox(getDaySize(dayHeight), theme.radius.sm),
                themed(theme).filled,
                slots?.dayInner,
                slots?.selectedDay,
              ]}
            />
          </GridMarker>
        ) : null}
        {weeks.map((week, row) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: keyed by grid slot so a month change updates the cells instead of remounting them.
          <View key={row} role={GRID_ROLE.row} style={[styles.week, slots?.week]}>
            {getWeekBands(week, hasRangeEnd, showOutsideDays).map((band, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: a band is its place in the week, so a range that changes stretches it.
              <RangeBand key={i} {...band} height={dayHeight} theme={theme} slots={slots} />
            ))}
            {week.map((state, column) => (
              <DayCell
                // biome-ignore lint/suspicious/noArrayIndexKey: as above.
                key={column}
                grid={grid}
                state={state}
                hidden={state.outside && !showOutsideDays}
                marked={marked}
                height={dayHeight}
                locale={locale}
                renderDay={renderDay}
                onSelect={onSelect}
                theme={theme}
                slots={slots}
              />
            ))}
          </View>
        ))}
      </View>
    </>
  );
};
