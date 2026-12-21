import type { Animated, GestureResponderEvent, PanResponderCallbacks, PanResponderGestureState } from 'react-native';
import { PanResponder } from 'react-native';

import { act, renderHook } from '@testing-library/react-native';

import * as animation from '@/core/animation';
import { lightTheme } from '@/core/theme/theme.constants';
import { SWIPE_DESIGN } from '@/display/swipeable/swipeable.constants';
import { useSwipeable } from './useSwipeable';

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
  const trailingActions = [{ label: 'Delete', onPress: jest.fn() }];
  const { result } = await renderHook(() => useSwipeable({ trailingActions, theme: lightTheme }));
  return {
    x: result.current.x,
    responder: create.mock.calls[0]?.[0] as PanResponderCallbacks,
    spring,
  };
};

describe('useSwipeable', () => {
  afterEach(() => jest.restoreAllMocks());

  it('carries on from where it was caught, once the native driver says where', async () => {
    const { x, responder } = await setup();
    x.setValue(-50);
    let answer: Parameters<typeof x.stopAnimation>[0];
    jest.spyOn(x, 'stopAnimation').mockImplementation((callback) => {
      answer = callback;
    });
    await act(() => {
      responder.onPanResponderGrant?.(EVENT, gesture({}));
      responder.onPanResponderMove?.(EVENT, gesture({ dx: -4 }));
    });
    expect(read(x)).toBe(-50);
    await act(() => {
      answer?.(-50);
      responder.onPanResponderMove?.(EVENT, gesture({ dx: -10 }));
    });
    expect(read(x)).toBe(-60);
  });

  it('caught past its actions, it stays put', async () => {
    const { x, responder } = await setup();
    x.setValue(-94);
    await act(() => {
      responder.onPanResponderGrant?.(EVENT, gesture({}));
      responder.onPanResponderMove?.(EVENT, gesture({}));
    });
    expect(read(x)).toBeCloseTo(-94);
  });

  it("springs at the row's own speed: the finger's, less past the actions, none where it's pinned", async () => {
    const { x, responder, spring } = await setup();
    const release = (dx: number, vx: number) =>
      act(() => {
        x.setValue(0);
        responder.onPanResponderGrant?.(EVENT, gesture({}));
        responder.onPanResponderRelease?.(EVENT, gesture({ dx, vx }));
      });
    const look = SWIPE_DESIGN[lightTheme.design];
    const velocity = () => spring.mock.lastCall?.[2]?.velocity;
    await release(-40, -1);
    expect(spring).toHaveBeenLastCalledWith(x, -look.actionWidth, expect.objectContaining({ clamp: false }));
    expect(velocity()).toBeCloseTo(-1);
    await release(-120, -1);
    expect(velocity()).toBeCloseTo(-look.resistance);
    await release(30, 1);
    expect(spring).toHaveBeenLastCalledWith(x, 0, expect.objectContaining({ clamp: true }));
    expect(velocity()).toBe(0);
  });
});
