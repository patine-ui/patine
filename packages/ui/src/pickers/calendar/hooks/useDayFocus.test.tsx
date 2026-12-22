import { act, fireEvent, render, renderHook, screen } from '@testing-library/react-native';

import { toDateKey } from '@/core/utils/date.utils';
import { Calendar } from '@/pickers/calendar/Calendar';
import type { DayGridProps } from '@/pickers/calendar/calendar.types';
import { useDayFocus } from './useDayFocus';

jest.mock('@/core/core.constants', () => ({
  ...jest.requireActual('@/core/core.constants'),
  IS_WEB: true,
}));
// The renderer has no DOM: cells mount in the order they're read, and focus is the last cell that took it.
const mockFocused: { current: unknown } = { current: null };
jest.mock('@/core/a11y/keyboard.utils', () => ({
  ...jest.requireActual('@/core/a11y/keyboard.utils'),
  inDocumentOrder: (items: readonly unknown[]) => items,
  focusedElement: () => mockFocused.current,
}));

const cells = () => screen.getAllByLabelText(/, 20\d\d$/);
const stops = () =>
  cells()
    .filter((cell) => cell.props.tabIndex !== -1)
    .map((cell) => cell.props.accessibilityLabel);

describe('the Tab stop among the days', () => {
  beforeEach(() => {
    mockFocused.current = null;
    jest.useFakeTimers({ now: new Date(2026, 9, 14), doNotFake: ['queueMicrotask', 'nextTick'] });
  });
  afterEach(() => jest.useRealTimers());

  it('is the chosen day, else today, else the first of the month', async () => {
    await render(<Calendar locale="en-US" value={new Date(2026, 9, 20)} />);
    await act(async () => {});
    expect(stops()).toEqual(['Tuesday, October 20, 2026']);
    await screen.unmount();

    await render(<Calendar locale="en-US" />);
    await act(async () => {});
    expect(stops()).toEqual(['Wednesday, October 14, 2026']);
    await fireEvent.press(screen.getByLabelText('Next'));
    await act(async () => {});
    expect(stops()).toEqual(['Sunday, November 1, 2026']);
  });
});

describe('the day focus is headed for', () => {
  const DAY = new Date(2026, 9, 20);
  const onDayPress = jest.fn();
  const onShowDate = jest.fn();
  const setup = async () => {
    const props = { weeks: [[{ date: DAY }]], onDayPress, onShowDate } as unknown as DayGridProps;
    const hook = await renderHook(() => useDayFocus(props));
    const focus = jest.fn();
    const draw = (date: Date) => {
      const node = { focus };
      hook.result.current.grid.update({ ref: { current: node }, value: toDateKey(date), rank: 0, disabled: false } as never);
      return node;
    };
    return {
      ...hook,
      focus,
      draw,
    };
  };

  beforeEach(() => {
    mockFocused.current = null;
    jest.useFakeTimers({ doNotFake: ['queueMicrotask', 'nextTick'] });
  });
  afterEach(() => jest.useRealTimers());

  it('gets it in the render a press leads to', async () => {
    const { result, rerender, focus, draw } = await setup();
    result.current.onSelect(DAY);
    draw(DAY);
    await rerender({});
    expect(focus).toHaveBeenCalledTimes(1);
  });

  it.each(['a press on the chosen day', 'a key toward a month the app keeps from showing'])('is forgotten after %s', async (request) => {
    const { result, rerender, focus, draw } = await setup();
    if (request.startsWith('a press')) {
      result.current.onSelect(DAY);
    } else {
      mockFocused.current = draw(DAY);
      const event = { nativeEvent: { key: 'PageDown' }, preventDefault: jest.fn(), stopPropagation: jest.fn() };
      (result.current.keys as { onKeyDown: (e: unknown) => void }).onKeyDown(event);
      expect(onShowDate).toHaveBeenCalled();
    }
    await act(() => jest.runOnlyPendingTimers());
    draw(DAY);
    draw(new Date(2026, 10, 20));
    await rerender({});
    expect(focus).not.toHaveBeenCalled();
  });
});
