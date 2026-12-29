import { StyleSheet } from 'react-native';

import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Gesture, PointerType } from 'react-native-gesture-handler';

import { PatineProvider } from '@/core/theme/ThemeProvider';
import { Slider } from './Slider';

const key = (k: string) => ({
  nativeEvent: { key: k },
  preventDefault: jest.fn(),
  stopPropagation: jest.fn(),
});

type Handlers = Record<'onBegin' | 'onStart' | 'onUpdate' | 'onFinalize', (e: object) => void>;

/** Renders with the track laid out 222 px wide: the 22 px thumb leaves 200 px of travel, 2 px per step of 0–100. */
const renderSlider = async (ui: React.ReactElement) => {
  const spy = jest.spyOn(Gesture, 'Pan');
  await render(ui);
  await fireEvent(screen.getByTestId('slider-track'), 'layout', { nativeEvent: { layout: { x: 0, y: 0, width: 222, height: 44 } } });
  let x = 0;
  let dragged = 0;
  const send = (name: keyof Handlers, translationX = 0, translationY = 0) =>
    act(() => {
      const { handlers } = (spy.mock.results.slice(-1)[0] as { value: { handlers: Handlers } }).value;
      handlers[name]({
        x: x + translationX,
        y: 22,
        absoluteX: x + translationX,
        absoluteY: 22 + translationY,
        translationX,
        translationY,
        pointerType: PointerType.TOUCH,
      });
    });
  const down = (at: number) => {
    x = at;
    dragged = 0;
    return send('onBegin');
  };
  return {
    down,
    /** The drag starts past the slop and moves on from there. */
    drag: async (distance: number) => {
      await send('onStart', 0);
      await send('onUpdate', distance);
      dragged = distance;
    },
    up: (translationX = dragged, translationY = 0) => send('onFinalize', translationX, translationY),
    tap: async (at: number) => {
      await down(at);
      await send('onFinalize');
    },
  };
};

describe('Slider', () => {
  afterEach(() => jest.restoreAllMocks());

  it('reports each step while dragging and commits once on release', async () => {
    const onValueChange = jest.fn();
    const onValueChanging = jest.fn();
    const pan = await renderSlider(
      <Slider defaultValue={10} onValueChange={onValueChange} onValueChanging={onValueChanging} testID="slider" />
    );
    await pan.down(111);
    expect(onValueChanging).not.toHaveBeenCalled();
    await pan.drag(0);
    expect(onValueChanging).toHaveBeenLastCalledWith(50);
    await pan.drag(40);
    expect(onValueChanging).toHaveBeenLastCalledWith(70);
    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.getByTestId('slider-track').props['aria-valuetext']).toEqual('70');
    await pan.up(40);
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(onValueChange).toHaveBeenCalledWith(70);
  });

  it('does not report a tap on the current value', async () => {
    const onValueChange = jest.fn();
    const pan = await renderSlider(<Slider value={50} onValueChange={onValueChange} testID="slider" />);
    await pan.tap(111);
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('sends the thumb to a tap on the track, and leaves it when the finger scrolls away', async () => {
    const onValueChange = jest.fn();
    const pan = await renderSlider(<Slider defaultValue={10} onValueChange={onValueChange} testID="slider" />);
    await pan.down(111);
    await pan.up(0, 30);
    expect(onValueChange).not.toHaveBeenCalled();
    await pan.tap(111);
    expect(onValueChange).toHaveBeenCalledWith(50);
  });

  it('follows the finger between steps, and lands on the step', async () => {
    const pan = await renderSlider(<Slider defaultValue={0} step={50} testID="slider" />);
    const place = () => StyleSheet.flatten(screen.getByTestId('slider-thumb-0').props.style).transform[0].translateX;
    await pan.down(11);
    await pan.drag(70);
    await screen.rerender(<Slider defaultValue={0} step={50} testID="slider" />);
    expect(place()).toBeCloseTo(70);
    await pan.up(70);
    await screen.rerender(<Slider defaultValue={0} step={50} testID="slider" />);
    expect(place()).toBeCloseTo(100);
  });

  it('goes the other way right to left', async () => {
    const onValueChange = jest.fn();
    const pan = await renderSlider(
      <PatineProvider dir="rtl">
        <Slider defaultValue={0} onValueChange={onValueChange} testID="slider" />
      </PatineProvider>
    );
    await pan.down(211);
    await pan.drag(-60);
    await pan.up(-60);
    expect(onValueChange).toHaveBeenCalledWith(30);
  });

  it('steps with keys and screen-reader actions, in steps, within min and max', async () => {
    const onValueChange = jest.fn();
    await render(<Slider defaultValue={20} min={0} max={50} step={10} onValueChange={onValueChange} testID="slider" />);
    const thumb = screen.getByRole('slider');
    await fireEvent(thumb, 'keyDown', key('ArrowRight'));
    expect(onValueChange).toHaveBeenLastCalledWith(30);
    await fireEvent(thumb, 'accessibilityAction', { nativeEvent: { actionName: 'decrement' } });
    expect(onValueChange).toHaveBeenLastCalledWith(20);
    await fireEvent(thumb, 'keyDown', key('End'));
    expect(onValueChange).toHaveBeenLastCalledWith(50);
    await fireEvent(thumb, 'keyDown', key('ArrowUp'));
    expect(onValueChange).toHaveBeenCalledTimes(3);
  });

  it('moves the nearest of two thumbs and keeps the range in order', async () => {
    const onValueChange = jest.fn();
    const pan = await renderSlider(<Slider range defaultValue={[20, 80]} onValueChange={onValueChange} testID="slider" />);
    await pan.down(161);
    await pan.drag(-160);
    await pan.up(-160);
    expect(onValueChange).toHaveBeenCalledWith([20, 20]);
    expect(screen.getByTestId('slider-thumb-0').props['aria-label']).toBe('Minimum');
  });

  it('follows a controlled value without reporting it', async () => {
    const onValueChange = jest.fn();
    await render(<Slider value={30} onValueChange={onValueChange} formatValue={(v) => `${v}%`} testID="slider" />);
    expect(screen.getByTestId('slider-track').props['aria-valuetext']).toEqual('30%');
    await screen.rerender(<Slider value={60} onValueChange={onValueChange} formatValue={(v) => `${v}%`} testID="slider" />);
    expect(screen.getByTestId('slider-track').props['aria-valuetext']).toEqual('60%');
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('shows the value bubble only while dragging, with valueLabel="drag"', async () => {
    const pan = await renderSlider(<Slider defaultValue={10} valueLabel="drag" testID="slider" />);
    expect(screen.queryByText('50')).toBeNull();
    await pan.down(111);
    await pan.drag(0);
    expect(screen.getByText('50')).toBeTruthy();
    await pan.up();
    expect(screen.queryByText('50')).toBeNull();
  });

  it('is reached by its whole track, and each of two by its own thumb', async () => {
    const { unmount } = await render(<Slider defaultValue={20} aria-label="Light" testID="slider" />);
    expect(screen.getByLabelText('Light').props.testID).toBe('slider-track');
    await unmount();
    await render(<Slider range defaultValue={[20, 80]} testID="slider" />);
    expect(screen.getAllByRole('slider').map((each) => each.props.testID)).toEqual(['slider-thumb-0', 'slider-thumb-1']);
  });

  it('ignores touches and keys while disabled', async () => {
    const onValueChange = jest.fn();
    await render(<Slider defaultValue={20} disabled onValueChange={onValueChange} testID="slider" />);
    const thumb = screen.getByRole('slider');
    await fireEvent(thumb, 'keyDown', key('ArrowRight'));
    expect(onValueChange).not.toHaveBeenCalled();
    expect(thumb.props['aria-disabled']).toBe(true);
  });

  it('keeps to the marks with snapToMarks, by drag and by key, and labels them', async () => {
    const onValueChange = jest.fn();
    const marks = [0, { value: 20, label: '20°C' }, { value: 37, label: '37°C' }, { value: 100, label: '100°C' }];
    const pan = await renderSlider(<Slider defaultValue={20} marks={marks} snapToMarks onValueChange={onValueChange} testID="slider" />);
    expect(screen.getByText('37°C')).toBeTruthy();
    await pan.tap(111);
    expect(onValueChange).toHaveBeenLastCalledWith(37);
    await fireEvent(screen.getByTestId('slider-thumb-0'), 'keyDown', key('ArrowRight'));
    expect(onValueChange).toHaveBeenLastCalledWith(100);
  });

  it('shows the value bubble always, on every thumb, with valueLabel="always"', async () => {
    await render(<Slider range defaultValue={[20, 80]} valueLabel="always" testID="slider" />);
    expect(screen.getByText('20')).toBeTruthy();
    expect(screen.getByText('80')).toBeTruthy();
  });
});
