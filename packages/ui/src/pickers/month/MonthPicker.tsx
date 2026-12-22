import { useControllableState } from '@/core/hooks/useControllableState';
import { ThemeScope, useTheme } from '@/core/theme/ThemeProvider';
import { clampDate, startOfMonth } from '@/core/utils/date.utils';
import { DateWheelPicker } from '@/pickers/date/DateWheelPicker';
import { MonthGrid } from './components/MonthGrid';
import { DEFAULT_MONTH_DISPLAY, MONTH_DISPLAY } from './month.constants';
import type { MonthPickerProps } from './month.types';
import { getMonthOrder } from './month.utils';

/** A month and year, such as a card's expiry or a report's month: wheels, or a grid of months. The value is its first day. */
export const MonthPicker = ({
  value,
  defaultValue,
  onValueChange,
  display: displayProp,
  locale,
  minDate,
  maxDate,
  yearRange,
  monthFormat,
  loop,
  itemHeight,
  visibleItems,
  variant,
  style,
  styles,
  theme: themeProp,
  testID,
}: MonthPickerProps) => {
  const theme = useTheme(themeProp);
  const [month, setMonth] = useControllableState(
    value,
    () => startOfMonth(clampDate(defaultValue ?? new Date(), minDate, maxDate)),
    onValueChange
  );
  const display = displayProp ?? DEFAULT_MONTH_DISPLAY;

  if (display === MONTH_DISPLAY.grid) {
    return (
      <MonthGrid
        value={month}
        onValueChange={setMonth}
        locale={locale}
        minDate={minDate}
        maxDate={maxDate}
        yearRange={yearRange}
        theme={theme}
        style={style}
        styles={styles}
        testID={testID}
      />
    );
  }
  return (
    <ThemeScope theme={themeProp}>
      <DateWheelPicker
        value={startOfMonth(month)}
        onValueChange={(date) => setMonth(startOfMonth(date))}
        order={getMonthOrder(locale)}
        locale={locale}
        minDate={minDate}
        maxDate={maxDate}
        yearRange={yearRange}
        monthFormat={monthFormat}
        loop={loop}
        itemHeight={itemHeight}
        visibleItems={visibleItems}
        variant={variant}
        style={style}
        styles={styles}
        theme={themeProp}
        testID={testID}
      />
    </ThemeScope>
  );
};
