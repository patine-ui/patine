import { useMemo } from 'react';

import { useControllableState } from '@/core/hooks/useControllableState';
import { useDesignOverride, useLabels } from '@/core/theme/ThemeProvider';
import { clampDate } from '@/core/utils/date.utils';
import { getYearBounds } from '@/pickers/calendar/calendar.utils';
import { MultiWheelPicker } from '@/pickers/wheel';
import { MONTH_FORMAT } from './date.constants';
import type { DateWheelPickerProps } from './date.types';
import { buildWheelDate, getDateColumnSpecs, getLocaleDateOrder } from './date.utils';

export const DateWheelPicker = ({
  value,
  defaultValue,
  onValueChange,
  onValueChanging,
  locale,
  minDate,
  maxDate,
  order,
  monthFormat = MONTH_FORMAT.long,
  yearRange,
  loop = true,
  itemHeight,
  visibleItems,
  variant,
  style,
  styles,
  theme: themeProp,
  design,
  testID,
}: DateWheelPickerProps) => {
  const theme = useDesignOverride(themeProp, design);
  const { dateColumns: columnNames } = useLabels();
  const [date, commit] = useControllableState(value, () => clampDate(defaultValue ?? new Date(), minDate, maxDate), onValueChange);

  const columns = useMemo(() => {
    const specs = getDateColumnSpecs({
      date,
      locale,
      monthFormat,
      minDate,
      maxDate,
      years: getYearBounds(new Date(), yearRange, minDate, maxDate),
      loop,
    });
    const dateWith = (part: keyof typeof specs, v: number) => buildWheelDate(date, { [part]: v }, minDate, maxDate);
    return (order ?? getLocaleDateOrder(locale)).map((part) => ({
      ...specs[part],
      'aria-label': columnNames[part],
      testID: testID ? `${testID}-${part}` : undefined,
      onValueChange: (v: number) => commit(dateWith(part, v)),
      onValueChanging: onValueChanging ? (v: number) => onValueChanging(dateWith(part, v)) : undefined,
    }));
  }, [columnNames, commit, date, locale, loop, maxDate, minDate, monthFormat, onValueChanging, order, testID, yearRange]);

  return (
    <MultiWheelPicker
      columns={columns}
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
