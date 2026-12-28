import type { GestureResponderEvent, PanResponderCallbacks, PanResponderGestureState } from 'react-native';
import { PanResponder, StyleSheet, Text } from 'react-native';

import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { Gesture } from 'react-native-gesture-handler';

import type { SettleOptions } from '@/core/animation/animation.types';
import * as animation from '@/core/animation/feel.utils';
import { BottomSheet } from './BottomSheet';
import { BottomSheetScrollView } from './BottomSheetScrollView';
import { ANSWERED_MS } from './sheet.constants';
import type { BottomSheetProps } from './sheet.types';

jest.mock('react-native/Libraries/Utilities/useWindowDimensions', () => ({
  __esModule: true,
  default: () => ({
    width: 400,
    height: 1000,
    scale: 1,
    fontScale: 1,
  }),
}));
jest.mock('@/core/animation/feel.utils', () => ({
  __esModule: true,
  ...jest.requireActual('@/core/animation/feel.utils'),
}));

const EVENT = { currentTarget: null } as unknown as GestureResponderEvent;
const gesture = (g: Partial<PanResponderGestureState>) =>
  ({
    dx: 0,
    dy: 0,
    vx: 0,
    vy: 0,
    ...g,
  }) as PanResponderGestureState;

/** Springs land at once, and what the sheet's handle gave Gesture Handler and its content PanResponder. */
const setup = async (props: Partial<BottomSheetProps> = {}) => {
  const land = (value: { set: (to: number) => void }, to: number, options?: SettleOptions) => {
    value.set(to);
    options?.onEnd?.();
  };
  const spring = jest.spyOn(animation, 'settle').mockImplementation((value, to, _shape, options) => land(value, to, options));
  jest.spyOn(animation, 'springTo').mockImplementation((value, to, shape, options) => animation.settle(value, to, shape, options));
  const pans = jest.spyOn(Gesture, 'Pan');
  const create = jest.spyOn(PanResponder, 'create');
  const onOpenChange = jest.fn();
  const onActiveSnapPointChange = jest.fn();
  const element = (more: Partial<BottomSheetProps> = {}) => (
    <BottomSheet
      open
      onOpenChange={onOpenChange}
      snapPoints={[0.3, 0.6, 0.9]}
      onActiveSnapPointChange={onActiveSnapPointChange}
      title="Places"
      {...props}
      {...more}
    >
      {props.children ?? <Text>Body</Text>}
    </BottomSheet>
  );
  const view = await render(element());
  const made = create.mock.calls.map(([config]) => config as PanResponderCallbacks);
  return {
    spring,
    onOpenChange,
    onActiveSnapPointChange,
    update: (more: Partial<BottomSheetProps>) => view.rerender(element(more)),
    /** The latest one that's on: a new stop makes a new gesture, and the drag of a sheet without stops is off. */
    handle: () => {
      const gestures = pans.mock.results.map(({ value }) => value).filter((pan) => pan.config.enabled);
      return gestures[gestures.length - 1].handlers as PanHandlers;
    },
    content: made.find((c) => c.onMoveShouldSetPanResponderCapture) as PanResponderCallbacks,
  };
};

/** A finger that far down from where it was put */
const fingerAt = (translationY: number) => ({
  absoluteY: translationY,
  translationY,
});

type PanHandlers = Record<'onBegin' | 'onStart' | 'onUpdate' | 'onFinalize', (e: ReturnType<typeof fingerAt>) => void>;

/** A finger on the handle: down, `dy` in one move at `vy` px/ms, and up, right away or after a `rest`. */
const drag = (handle: () => PanHandlers, dy: number, vy = 0, rest = 0) =>
  act(() => {
    const { onBegin, onStart, onUpdate, onFinalize } = handle();
    const now = jest.spyOn(Date, 'now');
    let time = 10_000;
    const at = (ms: number) => {
      time += ms;
      now.mockReturnValue(time);
    };
    at(0);
    onBegin(fingerAt(0));
    if (dy) {
      onStart(fingerAt(0));
      // Half of a single move's speed counts.
      at(vy ? Math.abs(dy / vy) / 2 : 100_000);
      onUpdate(fingerAt(dy));
    }
    at(rest);
    onFinalize(fingerAt(dy));
    now.mockRestore();
  });

const height = () => screen.getByRole('slider').props['aria-valuetext'] ?? screen.getByRole('slider').props.accessibilityValue?.text;

describe('BottomSheet with snapPoints', () => {
  afterEach(() => jest.restoreAllMocks());

  it('opens at the first stop, or at the default one', async () => {
    await setup();
    expect(height()).toBe('30%');
    await screen.unmount();
    await setup({ defaultActiveSnapPoint: 0.6 });
    expect(height()).toBe('60%');
  });

  it('is dragged between stops, reporting each to the app once', async () => {
    const { handle, onActiveSnapPointChange } = await setup();
    await drag(handle, -250);
    expect(height()).toBe('60%');
    expect(onActiveSnapPointChange.mock.calls).toEqual([[0.6]]);
    // Short of halfway, but flicked.
    await drag(handle, -40, -1.5);
    expect(height()).toBe('90%');
  });

  it('forgets the speed of a finger that stopped before letting go', async () => {
    const { handle } = await setup();
    await drag(handle, -40, -2, 300);
    expect(height()).toBe('30%');
  });

  it('leaves at the finger’s speed, and closes when dragged off the bottom', async () => {
    const { handle, spring, onOpenChange, onActiveSnapPointChange } = await setup();
    await drag(handle, 40, 0.1);
    expect(spring).toHaveBeenCalledWith(
      expect.anything(),
      600,
      expect.anything(),
      expect.objectContaining({ velocity: expect.closeTo(0.1) })
    );
    expect(onOpenChange).not.toHaveBeenCalled();
    await drag(handle, 200);
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(onActiveSnapPointChange).not.toHaveBeenCalled();
  });

  it('starts over at the default stop when it opens again', async () => {
    const { handle, update, onActiveSnapPointChange } = await setup();
    await drag(handle, -250);
    onActiveSnapPointChange.mockClear();
    await update({ open: false });
    await waitFor(() => expect(screen.queryByRole('slider')).toBeNull());
    await update({ open: true });
    expect(height()).toBe('30%');
    expect(onActiveSnapPointChange).not.toHaveBeenCalled();
  });

  it('stays open without swipe to close', async () => {
    const { handle, onOpenChange } = await setup({ enableSwipeToClose: false });
    await drag(handle, 280, 2);
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(height()).toBe('30%');
  });

  it('goes back when a controlled parent keeps its stop, and follows it when it changes, without reporting that', async () => {
    const { handle, spring, update, onActiveSnapPointChange } = await setup({ activeSnapPoint: 0.3 });
    await drag(handle, -250);
    expect(onActiveSnapPointChange).toHaveBeenCalledWith(0.6);
    expect(height()).toBe('30%');
    expect(spring).toHaveBeenCalledWith(expect.anything(), 600, expect.anything(), expect.anything());
    onActiveSnapPointChange.mockClear();
    await update({ activeSnapPoint: 0.9 });
    expect(height()).toBe('90%');
    expect(onActiveSnapPointChange).not.toHaveBeenCalled();
  });

  it('moves without dragging: screen readers adjust the handle, and a press goes up a stop, then back down', async () => {
    const { onOpenChange } = await setup();
    const handle = () => screen.getByRole('slider');
    const adjust = (actionName: string) => fireEvent(handle(), 'accessibilityAction', { nativeEvent: { actionName } });
    await adjust('increment');
    expect(height()).toBe('60%');
    await adjust('decrement');
    await adjust('decrement');
    expect(height()).toBe('30%');
    expect(onOpenChange).not.toHaveBeenCalled();
    await fireEvent.press(handle());
    await fireEvent.press(handle());
    expect(height()).toBe('90%');
    await fireEvent.press(handle());
    expect(height()).toBe('30%');
  });

  it('takes a tap on the handle as a press, but not one that only stops the sheet', async () => {
    // Run by hand: on a busy machine the real wait can end between two lines here.
    const waits: (() => void)[] = [];
    const later = setTimeout;
    jest.spyOn(globalThis, 'setTimeout').mockImplementation(((run: () => void, ms?: number) => {
      if (ms !== ANSWERED_MS) return later(run, ms);
      waits.push(run);
      return 0;
    }) as typeof setTimeout);
    const { handle, spring } = await setup();
    await drag(handle, 0);
    await fireEvent.press(screen.getByRole('slider'));
    expect(height()).toBe('60%');
    // The browser's click after a drag of it is the drag's.
    await drag(handle, -250);
    expect(height()).toBe('90%');
    await fireEvent.press(screen.getByRole('slider'));
    expect(height()).toBe('90%');
    await act(() => {
      for (const run of waits.splice(0)) run();
    });
    // A spring that never lands: the sheet is still on its way when it's touched.
    spring.mockImplementation(() => {});
    await fireEvent.press(screen.getByRole('slider'));
    expect(height()).toBe('30%');
    await drag(handle, 0);
    await fireEvent.press(screen.getByRole('slider'));
    expect(height()).not.toBe('60%');
  });

  it('takes a drag on scrolling content only while the content has no use for it', async () => {
    const { content, handle } = await setup({
      children: (
        <BottomSheetScrollView testID="list">
          <Text>Row</Text>
        </BottomSheetScrollView>
      ),
    });
    const takes = (dy: number) => content.onMoveShouldSetPanResponderCapture?.(EVENT, gesture({ dy }));
    const scrollTo = (y: number) => fireEvent(screen.getByTestId('list'), 'scroll', { nativeEvent: { contentOffset: { x: 0, y } } });
    expect(takes(-20)).toBe(true);
    expect(screen.getByTestId('list').props.scrollEnabled).toBe(false);
    await drag(handle, -600);
    expect(height()).toBe('90%');
    expect(screen.getByTestId('list').props.scrollEnabled).toBe(true);
    expect(takes(-20)).toBe(false);
    expect(takes(20)).toBe(true);
    await scrollTo(120);
    content.onStartShouldSetPanResponderCapture?.(EVENT, gesture({}));
    expect(takes(20)).toBe(false);
    // Back at its start within the same touch: the list keeps the drag it began, and the next one is the sheet's.
    await scrollTo(0);
    expect(takes(20)).toBe(false);
    content.onStartShouldSetPanResponderCapture?.(EVENT, gesture({}));
    expect(takes(20)).toBe(true);
  });

  it('takes a touch nothing in the content wants, before React Native’s Modal does and is then the only one asked about its moves', async () => {
    await setup();
    let node = screen.getByText('Body').parent;
    while (node && !node.props.onStartShouldSetResponder) node = node.parent;
    expect(node?.props.onStartShouldSetResponder()).toBe(true);
    // With no native view: iOS doesn't scroll a list inside one that holds the touch.
    expect(node).toHaveStyle({ display: 'contents' });
    // Inside the sheet, whose drag hears of the moves only as an ancestor of whoever holds the touch.
    let sheet = node?.parent;
    while (sheet && sheet.props.role !== 'dialog') sheet = sheet.parent;
    expect(sheet?.props.onMoveShouldSetResponderCapture).toBeDefined();
  });

  it('keeps its own height when the keyboard opens and closes, as new animated styles are lost in the keyboard’s layout animation', async () => {
    const { spring } = await setup({ defaultActiveSnapPoint: 0.9 });
    const sheet = () => screen.getByLabelText('Places');
    let room = sheet().parent;
    while (room && !room.props.onLayout) room = room.parent;
    const leaves = (height: number) => act(() => room?.props.onLayout({ nativeEvent: { layout: { height } } }));
    /** Where the sheet was last sent; 1 is its arrival. */
    const stop = () => spring.mock.calls.filter(([, to]) => to !== 1).pop()?.[1];
    const own = () => StyleSheet.flatten(sheet().props.style).height;
    expect(own()).toBe(900);
    await leaves(500);
    expect(own()).toBe(900);
    // Its stop is capped to what the keyboard leaves…
    expect(stop()).toBeGreaterThanOrEqual(400);
    await leaves(1000);
    expect(own()).toBe(900);
    // …and is back after it.
    expect(stop()).toBe(0);
  });

  it('leaves plain content alone on phones, where it cannot tell whether it scrolls', async () => {
    const { content } = await setup();
    expect(content.onMoveShouldSetPanResponderCapture?.(EVENT, gesture({ dy: -20 }))).toBe(false);
  });

  it('is a sheet as before without them, and in a centered modal', async () => {
    await setup({ snapPoints: undefined });
    expect(screen.queryByRole('slider')).toBeNull();
    await screen.unmount();
    await setup({ presentation: 'modal' });
    expect(screen.queryByRole('slider')).toBeNull();
  });

  it('without stops, stays under the top of the screen above the keyboard', async () => {
    await setup({ snapPoints: undefined });
    const sheet = () => screen.getByLabelText('Places');
    const maxHeight = () => StyleSheet.flatten(sheet().props.style).maxHeight;
    expect(maxHeight()).toBe(900);
    let room = sheet().parent;
    while (room && !room.props.onLayout) room = room.parent;
    await act(() => room?.props.onLayout({ nativeEvent: { layout: { height: 600 } } }));
    expect(maxHeight()).toBe(600 - 54);
  });
});
