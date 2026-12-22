import type { GestureResponderEvent, PanResponderCallbacks, PanResponderGestureState } from 'react-native';
import { PanResponder } from 'react-native';

import { act, renderHook } from '@testing-library/react-native';

import * as animation from '@/core/animation';
import { SIGNATURE_SPRINGS } from '@/core/animation';
import type { ToastData } from '@/feedback/toast/toast.types';
import { useToastItem } from './useToastItem';

jest.mock('@/core/animation', () => ({
  __esModule: true,
  ...jest.requireActual('@/core/animation'),
}));

const HEAVY = SIGNATURE_SPRINGS.heavy;
const EVENT = {} as GestureResponderEvent;
const gesture = (g: Partial<PanResponderGestureState>) =>
  ({
    dx: 0,
    dy: 0,
    vx: 0,
    vy: 0,
    ...g,
  }) as PanResponderGestureState;

const setup = async () => {
  const create = jest.spyOn(PanResponder, 'create');
  const spring = jest.spyOn(animation, 'springTo').mockImplementation(() => {});
  const onDismiss = jest.fn();
  const data: ToastData = { id: 1, type: 'default', message: 'Saved', open: true, onDismiss };
  const { result, rerender, unmount } = await renderHook(() =>
    useToastItem(data, { duration: Number.POSITIVE_INFINITY, spring: HEAVY, position: 'top' })
  );
  return {
    /** Where the finger has it, as drawn. */
    pulled: async () => {
      await rerender(undefined);
      return (result.current.style.transform as unknown as [{ translateX: number }])[0].translateX;
    },
    responder: create.mock.calls[0]?.[0] as PanResponderCallbacks,
    spring,
    unmount,
  };
};

describe('useToastItem', () => {
  afterEach(() => jest.restoreAllMocks());

  it('carries on from where it was caught, and springs back at the speed it was let go', async () => {
    const { pulled, responder, spring, unmount } = await setup();
    // Let go at 20, on a spring that never gets anywhere, and caught there.
    await act(() => {
      responder.onPanResponderGrant?.(EVENT, gesture({}));
      responder.onPanResponderMove?.(EVENT, gesture({ dx: 20 }));
      responder.onPanResponderRelease?.(EVENT, gesture({ dx: 20 }));
      responder.onPanResponderGrant?.(EVENT, gesture({}));
      responder.onPanResponderMove?.(EVENT, gesture({ dx: 5 }));
      // At once: a finger that rests before letting go has no speed.
      responder.onPanResponderRelease?.(EVENT, gesture({ dx: 5, vx: 0.1 }));
    });
    expect(await pulled()).toBe(25);
    expect(spring).toHaveBeenLastCalledWith(expect.anything(), 0, HEAVY, { velocity: 0.1 });
    await unmount();
  });

  it.each([1, -1])('keeps going the way it was thrown (%i)', async (way) => {
    const { responder, spring, unmount } = await setup();
    await act(() => {
      responder.onPanResponderGrant?.(EVENT, gesture({}));
      responder.onPanResponderRelease?.(EVENT, gesture({ dx: 80 * way, vx: 2 * way }));
    });
    expect(spring).toHaveBeenLastCalledWith(expect.anything(), 560 * way, HEAVY, { velocity: 2 * way });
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
