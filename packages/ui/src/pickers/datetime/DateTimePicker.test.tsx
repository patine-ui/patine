import { StyleSheet } from 'react-native';

import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { toDateKey } from '@/core';
import { DateTimePicker } from './DateTimePicker';

const H = 40;
const at = (d: number, h = 0, m = 0) => new Date(2026, 9, d, h, m);
const stamp = (d: Date) => `${toDateKey(d)} ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;
const scrollColumn = async (column: string, index: number) => {
  await fireEvent.scroll(screen.getByTestId(`dt-${column}-list`), { nativeEvent: { contentOffset: { y: index * H } } });
  await act(() => jest.advanceTimersByTime(500));
};

describe('DateTimePicker', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    // Outside the October 2026 dates below, so no day is labelled 'Today' whenever the suite runs.
    jest.setSystemTime(new Date(2026, 0, 15));
  });
  afterEach(() => jest.useRealTimers());

  describe('wheel display', () => {
    const range = { minDate: at(1), maxDate: at(31, 23, 59) };

    it('shows the day next to the time', async () => {
      await render(<DateTimePicker display="wheel" value={at(27, 9, 5)} {...range} locale="en-US" format="24h" loop={false} testID="dt" />);
      expect(screen.getByTestId('dt-day').props['aria-valuetext']).toBe('Tue, Oct 27');
      expect(screen.getByTestId('dt-hour').props['aria-valuetext']).toBe('09');
    });

    it('gives the day most of the room, so a long language reads whole on a narrow phone', async () => {
      await render(<DateTimePicker display="wheel" value={at(27, 9, 5)} {...range} locale="pt-BR" testID="dt" />);
      const flexOf = (column: string) => StyleSheet.flatten(screen.getByTestId(`dt-${column}`).props.style).flex;
      expect(flexOf('day')).toBeGreaterThan(4 * flexOf('hour'));
      expect(screen.getByTestId('dt-day').props['aria-valuetext']).toBe('ter., 27 de out.');
    });

    it('changes the day and keeps the time', async () => {
      const onValueChange = jest.fn();
      await render(
        <DateTimePicker
          display="wheel"
          value={at(27, 9, 5)}
          {...range}
          format="24h"
          loop={false}
          onValueChange={onValueChange}
          testID="dt"
        />
      );
      await scrollColumn('day', 4);
      expect(stamp(onValueChange.mock.calls[0][0])).toBe('2026-10-05 9:05');
    });

    it('changes the time and keeps the day', async () => {
      const onValueChange = jest.fn();
      await render(
        <DateTimePicker
          display="wheel"
          value={at(27, 9, 5)}
          {...range}
          format="24h"
          loop={false}
          onValueChange={onValueChange}
          testID="dt"
        />
      );
      await scrollColumn('hour', 18);
      expect(stamp(onValueChange.mock.calls[0][0])).toBe('2026-10-27 18:05');
    });

    it('clamps to minDate when moving onto its day', async () => {
      const onValueChange = jest.fn();
      await render(
        <DateTimePicker
          display="wheel"
          value={at(2, 8)}
          minDate={at(1, 10)}
          maxDate={at(31)}
          format="24h"
          loop={false}
          onValueChange={onValueChange}
          testID="dt"
        />
      );
      await scrollColumn('day', 0);
      expect(stamp(onValueChange.mock.calls[0][0])).toBe('2026-10-01 10:00');
    });
  });

  describe('calendar display', () => {
    it('picks a day and keeps the time', async () => {
      const onValueChange = jest.fn();
      await render(
        <DateTimePicker
          display="calendar"
          timeDisplay="wheel"
          value={at(27, 14, 30)}
          format="24h"
          onValueChange={onValueChange}
          testID="dt"
        />
      );
      await fireEvent.press(screen.getByLabelText(/October 12, 2026/));
      expect(stamp(onValueChange.mock.calls[0][0])).toBe('2026-10-12 14:30');
    });

    it('picks a time and keeps the day', async () => {
      const onValueChange = jest.fn();
      await render(
        <DateTimePicker
          display="calendar"
          timeDisplay="wheel"
          value={at(27, 14, 30)}
          format="24h"
          loop={false}
          onValueChange={onValueChange}
          testID="dt"
        />
      );
      await scrollColumn('time-minute', 45);
      expect(stamp(onValueChange.mock.calls[0][0])).toBe('2026-10-27 14:45');
    });
  });

  it('shows a calendar with time columns to click, or with fields to type into', async () => {
    const onValueChange = jest.fn();
    const { rerender } = await render(
      <DateTimePicker value={at(20, 9, 0)} onValueChange={onValueChange} format="24h" timeDisplay="input" testID="dt" />
    );
    expect(screen.getByTestId('dt-calendar')).toBeTruthy();
    await fireEvent.changeText(screen.getByTestId('dt-time-hour'), '14');
    expect(stamp(onValueChange.mock.calls[0][0])).toBe('2026-10-20 14:00');

    await rerender(<DateTimePicker value={at(20, 9, 0)} onValueChange={onValueChange} format="24h" minuteInterval={15} testID="dt" />);
    expect(screen.getByTestId('dt-calendar')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Minute 45'));
    expect(stamp(onValueChange.mock.calls[1][0])).toBe('2026-10-20 9:45');
  });

  it('picks the time with the given timeDisplay with the calendar', async () => {
    await render(<DateTimePicker value={at(20, 9, 0)} format="24h" timeDisplay="wheel" testID="dt" />);
    expect(screen.getByTestId('dt-calendar')).toBeTruthy();
    expect(screen.getByTestId('dt-time-hour-list')).toBeTruthy();
    expect(screen.queryByLabelText('Hour 09')).toBeNull();
  });
});
