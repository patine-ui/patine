import type { GestureResponderEvent } from 'react-native';

import { act, renderHook } from '@testing-library/react-native';

import { setFeedback } from '@/core/feedback/feedback';
import { lightTheme } from '@/core/theme/theme.constants';
import { useClockDial } from './useClockDial';

const { snap } = lightTheme.motion.springs;
const at = (h: number, m = 0) => new Date(2026, 9, 25, h, m);
const hhmm = (d: Date) => `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;

const history = (time: number) => ({
  touchBank: [
    {
      touchActive: true,
      currentTimeStamp: time,
      previousTimeStamp: time - 1,
      currentPageX: 0,
      currentPageY: time,
      previousPageX: 0,
      previousPageY: time - 1,
    },
  ],
  numberActiveTouches: 1,
  indexOfSingleActiveTouch: 0,
  mostRecentTimeStamp: time,
});

const setup = (date: Date, options = {}, inputOnly = false) => {
  const onValueChange = jest.fn();
  const hook = renderHook(() =>
    useClockDial(date, onValueChange, { format: '12h', dayPeriodLabels: ['AM', 'PM'], ...options }, snap, inputOnly)
  );
  return {
    onValueChange,
    hook,
  };
};

describe('useClockDial', () => {
  it('starts on the hours of a 12h dial, with 12 numbers and the time in large type', async () => {
    const { hook } = setup(at(21, 5));
    const { result } = await hook;
    expect(result.current).toMatchObject({ mode: 'hour', is12: true, isPM: true, hourLabel: '9', minuteLabel: '05', selected: 21 });
    expect(result.current.numbers).toHaveLength(12);
    expect(result.current.handRadius).toBe(104);
  });

  it('puts 24 numbers on a 24h dial', async () => {
    const { hook } = setup(at(9), { format: '24h' });
    const { result } = await hook;
    expect(result.current.numbers).toHaveLength(24);
    expect(result.current.hourLabel).toBe('09');
  });

  it('switches AM/PM, and does nothing when the half is already chosen', async () => {
    const { onValueChange, hook } = setup(at(9, 30));
    const { result } = await hook;
    await act(() => result.current.selectPeriod(false));
    expect(onValueChange).not.toHaveBeenCalled();
    await act(() => result.current.selectPeriod(true));
    expect(hhmm(onValueChange.mock.calls[0][0])).toBe('21:30');
  });

  it('steps the hour, or the minutes by the interval, wrapping around', async () => {
    const { onValueChange, hook } = setup(at(23, 55), { minuteInterval: 5 });
    const { result } = await hook;
    await act(() => result.current.step(1));
    expect(hhmm(onValueChange.mock.calls[0][0])).toBe('0:55');
    await act(() => result.current.setMode('minute'));
    await act(() => result.current.step(1));
    expect(hhmm(onValueChange.mock.calls[1][0])).toBe('23:00');
  });

  it('keeps the time within minTime and maxTime', async () => {
    const { onValueChange, hook } = setup(at(17), { format: '24h', maxTime: at(17, 30) });
    const { result } = await hook;
    await act(() => result.current.step(1));
    expect(hhmm(onValueChange.mock.calls[0][0])).toBe('17:30');
  });

  it('sets a typed time once it is valid, and shows the typing until the field is left', async () => {
    const { onValueChange, hook } = setup(at(9), { format: '24h' });
    const { result } = await hook;
    await act(() => result.current.toggleTyping());
    expect(result.current.typing).toBe(true);
    await act(() => result.current.type('hour', '2'));
    expect(hhmm(onValueChange.mock.calls[0][0])).toBe('2:00');
    await act(() => result.current.type('hour', '25'));
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(result.current.fieldText('hour')).toBe('25');
    await act(() => result.current.endTyping());
    expect(result.current.fieldText('hour')).toBe('09');
  });

  it('starts typing in input-only mode', async () => {
    const { hook } = setup(at(9), {}, true);
    const { result } = await hook;
    expect(result.current.typing).toBe(true);
  });

  it('moves to the fields, and back to the dial, when input-only mode changes on a mounted picker', async () => {
    const { result, rerender } = await renderHook(
      ({ inputOnly }: { inputOnly: boolean }) => useClockDial(at(9), jest.fn(), { format: '12h' }, snap, inputOnly),
      { initialProps: { inputOnly: false } }
    );
    expect(result.current.typing).toBe(false);
    await rerender({ inputOnly: true });
    expect(result.current.typing).toBe(true);
    await rerender({ inputOnly: false });
    expect(result.current.typing).toBe(false);
  });

  it('ticks once for each hour the hand is dragged over', async () => {
    const heard: string[] = [];
    let clock = Date.now();
    const time = jest.spyOn(Date, 'now').mockImplementation(() => {
      clock += 50;
      return clock;
    });
    setFeedback({ playSound: (name) => heard.push(name) });
    const { hook } = setup(at(3));
    const { result } = await hook;
    const { panHandlers } = result.current;
    // The dial is 256 wide with its middle at 128: 3 is to the right, 6 at the bottom.
    const touch = (x: number, y: number) =>
      ({
        nativeEvent: { pageX: x, pageY: y, locationX: x, locationY: y },
        touchHistory: history(y),
      }) as unknown as GestureResponderEvent;
    await act(() => panHandlers.onResponderGrant?.(touch(232, 128)));
    expect(heard).toEqual([]);
    for (const y of [228, 230, 232]) await act(() => panHandlers.onResponderMove?.(touch(128, y)));
    expect(heard).toEqual(['tick']);
    setFeedback({ playSound: undefined });
    time.mockRestore();
  });
});
