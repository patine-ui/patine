import { GRID_ROLE } from '@/core/a11y/grid.utils';
import { IS_WEB } from '@/core/core.constants';
import { View } from '@/core/primitives/View';
import { styles } from '@/pickers/calendar/calendar.styles';
import type { DayGridProps } from '@/pickers/calendar/calendar.types';
import { useDayFocus } from '@/pickers/calendar/hooks/useDayFocus';
import { DayCell } from './DayCell';
import { WeekdayRow } from './WeekdayRow';

export const DayGrid = (props: DayGridProps) => {
  const { label, multiple, weeks, weekdays, showWeekdays, showOutsideDays, hasRangeEnd, dayHeight, locale, renderDay, theme, slots } =
    props;
  const { grid, onSelect, keys } = useDayFocus(props);
  return (
    <>
      {showWeekdays && <WeekdayRow weekdays={weekdays} theme={theme} slots={slots} />}
      <View
        role={GRID_ROLE.grid}
        aria-label={IS_WEB ? label : undefined}
        aria-multiselectable={IS_WEB && multiple ? true : undefined}
        {...keys}
      >
        {weeks.map((week, row) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: keyed by grid slot so a month change updates the cells instead of remounting them.
          <View key={row} role={GRID_ROLE.row} style={[styles.week, slots?.week]}>
            {week.map((state, column) => (
              <DayCell
                // biome-ignore lint/suspicious/noArrayIndexKey: as above.
                key={column}
                grid={grid}
                state={state}
                hidden={state.outside && !showOutsideDays}
                hasRangeEnd={hasRangeEnd}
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
