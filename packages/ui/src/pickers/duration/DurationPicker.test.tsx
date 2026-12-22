import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { DurationPicker } from './DurationPicker';

const H = 40;
const scrollColumn = async (column: string, index: number) => {
  await fireEvent.scroll(screen.getByTestId(`duration-${column}-list`), { nativeEvent: { contentOffset: { y: index * H } } });
  await act(() => jest.advanceTimersByTime(500));
};

describe('DurationPicker', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('shows hours and minutes with their units, and reads them to screen readers', async () => {
    await render(<DurationPicker display="wheel" value={5400} testID="duration" />);
    expect(screen.getByTestId('duration-hours').props['aria-valuetext']).toBe('1');
    expect(screen.getByTestId('duration-minutes').props['aria-valuetext']).toBe('30');
    expect(screen.getByLabelText('Hours')).toBeTruthy();
    expect(screen.getByText('h')).toBeTruthy();
    expect(screen.getByText('min')).toBeTruthy();
    expect(screen.queryByTestId('duration-seconds')).toBeNull();
  });

  it('reports the new duration in seconds', async () => {
    const onValueChange = jest.fn();
    await render(<DurationPicker display="wheel" value={5400} loop={false} onValueChange={onValueChange} testID="duration" />);
    await scrollColumn('minutes', 45);
    expect(onValueChange).toHaveBeenLastCalledWith(3600 + 45 * 60);
    await scrollColumn('hours', 2);
    expect(onValueChange).toHaveBeenLastCalledWith(2 * 3600 + 30 * 60);
  });

  it('clamps a change that lands below min', async () => {
    const onValueChange = jest.fn();
    await render(
      <DurationPicker display="wheel" value={3600 + 10 * 60} min={30 * 60} loop={false} onValueChange={onValueChange} testID="duration" />
    );
    await scrollColumn('hours', 0);
    expect(onValueChange).toHaveBeenLastCalledWith(30 * 60);
  });

  it('counts minutes and seconds without hours', async () => {
    const onValueChange = jest.fn();
    await render(
      <DurationPicker
        display="wheel"
        defaultValue={90}
        showHours={false}
        showSeconds
        loop={false}
        onValueChange={onValueChange}
        testID="duration"
      />
    );
    expect(screen.queryByTestId('duration-hours')).toBeNull();
    await scrollColumn('seconds', 45);
    expect(onValueChange).toHaveBeenLastCalledWith(60 + 45);
  });

  it('types the numbers into boxes with display="input", ignoring what is not a step yet', async () => {
    const onValueChange = jest.fn();
    await render(<DurationPicker value={5400} minuteInterval={15} onValueChange={onValueChange} display="input" testID="duration" />);
    expect(screen.getByLabelText('Hours').props.value).toBe('1');
    await fireEvent(screen.getByTestId('duration-minutes'), 'focus');
    await fireEvent.changeText(screen.getByTestId('duration-minutes'), '4');
    expect(onValueChange).not.toHaveBeenCalled();
    await fireEvent.changeText(screen.getByTestId('duration-minutes'), '45');
    expect(onValueChange).toHaveBeenLastCalledWith(3600 + 45 * 60);
  });

  it('picks from columns of cells under their units by default', async () => {
    const onValueChange = jest.fn();
    await render(<DurationPicker value={5400} minuteInterval={15} onValueChange={onValueChange} testID="duration" />);
    expect(screen.getByLabelText('Hours 1').props.accessibilityState).toMatchObject({ selected: true });
    expect(screen.getByText('min', { includeHiddenElements: true })).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Minutes 45'));
    expect(onValueChange).toHaveBeenLastCalledWith(3600 + 45 * 60);
  });
});
