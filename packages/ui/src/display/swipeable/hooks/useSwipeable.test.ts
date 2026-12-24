import type { GestureResponderEvent, PanResponderCallbacks, PanResponderGestureState } from 'react-native';
import { PanResponder } from 'react-native';

import { act, renderHook } from '@testing-library/react-native';

import * as animation from '@/core/animation/feel.utils';
import { lightTheme } from '@/core/theme/theme.constants';
import { SWIPE_LOOK } from '@/display/swipeable/swipeable.constants';
import { useSwipeable } from './useSwipeable';

jest.mock('@/core/animation/feel.utils', () => ({
  __esModule: true,
  ...jest.requireActual('@/core/animation/feel.utils'),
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

const setup = async () => {
  const create = jest.spyOn(PanResponder, 'create');
  const spring = jest.spyOn(animation, 'springTo').mockImplementation(jest.fn());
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

  it('carries on from where it was caught, past its actions too', async () => {
    const { x, responder } = await setup();
    const drag = (dx: number) =>
      act(() => {
        responder.onPanResponderGrant?.(EVENT, gesture({}));
        responder.onPanResponderMove?.(EVENT, gesture({ dx }));
      });
    x.set(-50);
    await drag(-10);
    expect(x.get()).toBe(-60);
    x.set(-94);
    await drag(0);
    expect(x.get()).toBeCloseTo(-94);
  });

  it("springs at the row's own speed: the finger's, less past the actions, none where it's pinned", async () => {
    const { x, responder, spring } = await setup();
    const { snap } = lightTheme.motion.springs;
    const release = (dx: number, vx: number) =>
      act(() => {
        x.set(0);
        responder.onPanResponderGrant?.(EVENT, gesture({}));
        responder.onPanResponderRelease?.(EVENT, gesture({ dx, vx }));
      });
    const velocity = () => spring.mock.lastCall?.[3]?.velocity;
    await release(-40, -1);
    expect(spring).toHaveBeenLastCalledWith(x, -SWIPE_LOOK.actionWidth, snap, expect.objectContaining({ clamp: false }));
    expect(velocity()).toBeCloseTo(-1);
    await release(-120, -1);
    expect(velocity()).toBeCloseTo(-SWIPE_LOOK.resistance);
    await release(30, 1);
    expect(spring).toHaveBeenLastCalledWith(x, 0, snap, expect.objectContaining({ clamp: true }));
    expect(velocity()).toBe(0);
  });
});
