import type { Animated, GestureResponderEvent, PanResponderCallbacks, PanResponderGestureState } from 'react-native';
import { PanResponder } from 'react-native';

import { act, renderHook } from '@testing-library/react-native';

import * as animation from '@/core/animation';
import type { ToastData } from '@/feedback/toast/toast.types';
import { useToastItem } from './useToastItem';

jest.mock('@/core/animation', () => ({
  __esModule: true,
  ...jest.requireActual('@/core/animation'),
}));

const EVENT = {} as GestureResponderEvent;
const gesture = (g: Partial<PanResponderGestureState>) =>
  ({
    dx: 0,
    dy: 0,
    vx: 0,
    vy: 0,
    ...g,
  }) as PanResponderGestureState;
const read = (value: Animated.Value) => (value as unknown as { __getValue: () => number }).__getValue();

const setup = async () => {
  const create = jest.spyOn(PanResponder, 'create');
  const spring = jest.spyOn(animation, 'spring').mockReturnValue({ start: jest.fn() } as never);
  const onDismiss = jest.fn();
  const data: ToastData = { id: 1, type: 'default', message: 'Saved', open: true, onDismiss };
  const { result, unmount } = await renderHook(() =>
    useToastItem(data, { duration: Number.POSITIVE_INFINITY, animationDuration: 200, position: 'top' })
  );
  const [, slide] = result.current.style.transform as [unknown, { translateX: Animated.Value }];
  return {
    drag: slide.translateX,
    responder: create.mock.calls[0]?.[0] as PanResponderCallbacks,
    spring,
    unmount,
  };
};

describe('useToastItem', () => {
  afterEach(() => jest.restoreAllMocks());

  it('carries on from where it was caught, and springs back at the speed it was let go', async () => {
    const { drag, responder, spring, unmount } = await setup();
    drag.setValue(20);
    await act(() => {
      responder.onPanResponderGrant?.(EVENT, gesture({}));
      responder.onPanResponderMove?.(EVENT, gesture({ dx: 5 }));
    });
    expect(read(drag)).toBe(25);
    await act(() => responder.onPanResponderRelease?.(EVENT, gesture({ dx: 5, vx: 0.1 })));
    expect(spring).toHaveBeenLastCalledWith(drag, 0, { velocity: 0.1 });
    await unmount();
  });

  it.each([1, -1])('keeps going the way it was thrown (%i)', async (way) => {
    const { drag, responder, spring, unmount } = await setup();
    await act(() => {
      responder.onPanResponderGrant?.(EVENT, gesture({}));
      responder.onPanResponderRelease?.(EVENT, gesture({ dx: 80 * way, vx: 2 * way }));
    });
    expect(spring).toHaveBeenLastCalledWith(drag, 480 * way, { velocity: 2 * way });
    await unmount();
  });

  it('fades where it is when reducing motion', async () => {
    jest.spyOn(animation, 'useReducedMotion').mockReturnValue(true);
    const { responder, spring, unmount } = await setup();
    await act(() => {
      responder.onPanResponderGrant?.(EVENT, gesture({}));
      responder.onPanResponderRelease?.(EVENT, gesture({ dx: 80, vx: 2 }));
    });
    expect(spring).not.toHaveBeenCalled();
    await unmount();
  });
});
