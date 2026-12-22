import { useControllableState } from '@/core/hooks/useControllableState';
import { ThemeScope, useTheme } from '@/core/theme/ThemeProvider';
import { MultiWheelPicker } from '@/pickers/wheel';
import { ClockDial } from './components/ClockDial';
import { TimePanel } from './components/TimePanel';
import { useTimeColumns } from './hooks/useTimeColumns';
import { TIME_DISPLAY } from './time.constants';
import type { TimePickerProps } from './time.types';
import { resolveTimeDisplay } from './time.utils';

export const TimePicker = ({
  value,
  defaultValue,
  onValueChange,
  display: displayProp,
  itemHeight,
  visibleItems,
  variant,
  style,
  styles,
  theme: themeProp,
  testID,
  ...options
}: TimePickerProps) => {
  const theme = useTheme(themeProp);
  const [date, setDate] = useControllableState(value, () => defaultValue ?? new Date(), onValueChange);
  const { columns, separator } = useTimeColumns({ ...options, date, onValueChange: setDate, testID });
  const display = resolveTimeDisplay(displayProp, !!options.showSeconds);

  if (display === TIME_DISPLAY.dial || display === TIME_DISPLAY.input) {
    return (
      <ClockDial
        inputOnly={display === TIME_DISPLAY.input}
        date={date}
        onValueChange={setDate}
        options={options}
        theme={theme}
        style={style}
        testID={testID}
      />
    );
  }
  if (display === TIME_DISPLAY.list) {
    return <TimePanel columns={columns} visibleRows={visibleItems} theme={theme} style={style} testID={testID} />;
  }
  return (
    <ThemeScope theme={themeProp}>
      <MultiWheelPicker
        columns={columns}
        separator={separator}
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
