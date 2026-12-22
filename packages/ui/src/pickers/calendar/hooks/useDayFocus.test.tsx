import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { Calendar } from '@/pickers/calendar/Calendar';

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
