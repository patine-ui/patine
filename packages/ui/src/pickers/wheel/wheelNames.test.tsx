import type { ReactElement } from 'react';

import { render, screen } from '@testing-library/react-native';

import { PatineProvider } from '@/core/theme/ThemeProvider';
import { DateWheelPicker } from '@/pickers/date/DateWheelPicker';
import { DateTimePicker } from '@/pickers/datetime/DateTimePicker';
import { DurationPicker } from '@/pickers/duration/DurationPicker';
import { MonthPicker } from '@/pickers/month/MonthPicker';
import { TimePicker } from '@/pickers/time/TimePicker';

const LABELS = { time: { hour: 'Heure', period: 'Matin ou soir' }, dateColumns: { day: 'Jour' }, durationColumns: { hours: 'Heures' } };
const AT = new Date(2026, 9, 25, 9, 30);

const names = async (picker: ReactElement) => {
  await render(<PatineProvider labels={LABELS}>{picker}</PatineProvider>);
  return screen.getAllByRole('slider').map((wheel) => wheel.props.accessibilityLabel ?? wheel.props['aria-label']);
};

describe('wheel names', () => {
  it.each([
    ['time', <TimePicker key="t" value={AT} format="12h" showSeconds display="wheel" />, ['Heure', 'Minute', 'Second', 'Matin ou soir']],
    ['date', <DateWheelPicker key="d" value={AT} locale="en-GB" />, ['Jour', 'Month', 'Year']],
    ['month', <MonthPicker key="m" value={AT} locale="en-US" display="wheel" />, ['Month', 'Year']],
    ['date and time', <DateTimePicker key="dt" value={AT} format="24h" display="wheel" />, ['Jour', 'Heure', 'Minute']],
    ['duration', <DurationPicker key="u" value={0} display="wheel" />, ['Heures', 'Minutes']],
  ])('names every %s wheel from the labels', async (_, picker, expected) => {
    expect(await names(picker)).toEqual(expected);
  });
});
