import { PICKER_DISPLAY } from '@/core/core.constants';
import { useControllableState } from '@/core/hooks/useControllableState';
import { clampDate } from '@/core/utils/date.utils';
import { DEFAULT_TIME_DISPLAY } from '@/pickers/time/time.constants';
import { DateTimeCalendar } from './components/DateTimeCalendar';
import { DateTimeWheels } from './components/DateTimeWheels';
import { TIME_POSITION } from './datetime.constants';
import type { DateTimePickerProps } from './datetime.types';

/**
 * Date and time picker.
 * - `display="wheel"`: day, hour, minute (and AM/PM) wheels in one row
 * - `display="calendar"` (the default): a month grid with the time under it, or beside it with `timePosition="beside"`
 */
export const DateTimePicker = ({
  value,
  defaultValue,
  onValueChange,
  display = PICKER_DISPLAY.calendar,
  timePosition = TIME_POSITION.below,
  timeDisplay = DEFAULT_TIME_DISPLAY,
  theme,
  ...rest
}: DateTimePickerProps) => {
  const [date, setDate] = useControllableState(
    value,
    () => clampDate(defaultValue ?? new Date(), rest.minDate, rest.maxDate),
    onValueChange
  );
  const Display = display === PICKER_DISPLAY.calendar ? DateTimeCalendar : DateTimeWheels;
  return <Display {...rest} theme={theme} timeDisplay={timeDisplay} timePosition={timePosition} date={date} onValueChange={setDate} />;
};
