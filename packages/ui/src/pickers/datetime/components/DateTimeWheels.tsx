import { useCallback, useMemo } from 'react';

import { useLabels } from '@/core/theme/ThemeProvider';
import { startOfDay } from '@/core/utils/date.utils';
import { DAY_COLUMN_FLEX, PERIOD_COLUMN_FLEX } from '@/pickers/datetime/datetime.constants';
import type { DateTimeViewProps } from '@/pickers/datetime/datetime.types';
import { formatDayLabel, getDayItems, getDayTimeBounds, getDayWheelBounds, withDay } from '@/pickers/datetime/datetime.utils';
import { useTimeColumns } from '@/pickers/time/hooks/useTimeColumns';
import { TIME_COLUMN } from '@/pickers/time/time.constants';
import { MultiWheelPicker } from '@/pickers/wheel';
import { styles as wheelStyles } from '@/pickers/wheel/wheel.styles';

/** One day wheel next to the time wheels, under a single selection band. */
export const DateTimeWheels = ({
  date,
  onValueChange,
  onValueChanging,
  locale,
  minDate,
  maxDate,
  formatDay = formatDayLabel,
  calendarProps: _calendarProps,
  timeDisplay: _timeDisplay,
  timePosition: _timePosition,
  itemHeight,
  visibleItems,
  variant,
  style,
  styles: slots,
  theme,
  testID,
  ...timeOptions
}: DateTimeViewProps) => {
  const time = useTimeColumns({
    ...timeOptions,
    ...getDayTimeBounds(date, minDate, maxDate),
    date,
    onValueChange,
    onValueChanging,
    locale,
    testID,
  });
  const { day: dayName } = useLabels().dateColumns;
  const [first, last] = getDayWheelBounds(date, minDate, maxDate);
  const days = useMemo(() => getDayItems([first, last], formatDay, locale), [first, last, formatDay, locale]);

  const dayColumn = useMemo(() => {
    const dateOn = (day: number) => withDay(date, new Date(day), minDate, maxDate);
    return {
      key: 'day',
      'aria-label': dayName,
      items: days,
      value: startOfDay(date).getTime(),
      flex: DAY_COLUMN_FLEX,
      testID: testID ? `${testID}-day` : undefined,
      onValueChange: (day: number) => onValueChange(dateOn(day)),
      onValueChanging: onValueChanging ? (day: number) => onValueChanging(dateOn(day)) : undefined,
    };
  }, [date, dayName, days, maxDate, minDate, onValueChange, onValueChanging, testID]);

  const columns = useMemo(
    () => [
      dayColumn,
      ...time.columns.map((column) =>
        column.key === TIME_COLUMN.period
          ? {
              ...column,
              flex: PERIOD_COLUMN_FLEX,
            }
          : { ...column, style: wheelStyles.digits }
      ),
    ],
    [dayColumn, time.columns]
  );
  const separator = useCallback((leftIndex: number) => (leftIndex === 0 ? null : time.separator(leftIndex - 1)), [time.separator]);

  const styles = useMemo(
    () => ({
      ...slots,
      item: [wheelStyles.tight, slots?.item],
    }),
    [slots]
  );

  return (
    <MultiWheelPicker
      columns={columns}
      separator={separator}
      itemHeight={itemHeight}
      visibleItems={visibleItems}
      variant={variant}
      style={style}
      styles={styles}
      theme={theme}
      testID={testID}
    />
  );
};
