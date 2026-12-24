import type { GestureResponderEvent, PanResponderCallbacks, PanResponderGestureState } from 'react-native';
import { I18nManager, PanResponder } from 'react-native';

import { renderHook } from '@testing-library/react-native';

import { useSwipe } from './useSwipe';

const EVENT = {} as GestureResponderEvent;
const gesture = (g: Partial<PanResponderGestureState>) =>
  ({
    dx: 0,
    dy: 0,
    vx: 0,
    vy: 0,
    ...g,
  }) as PanResponderGestureState;

/** The callbacks the hook gives its PanResponder. */
const captureResponder = () => {
  const spy = jest.spyOn(PanResponder, 'create');
  return () => spy.mock.calls[0]?.[0] as PanResponderCallbacks;
};

const setup = () => ({
  canGo: jest.fn((_delta: number) => true),
  go: jest.fn(),
  slide: {
    style: {},
    from: jest.fn(),
    hold: jest.fn(),
    follow: jest.fn(),
    settle: jest.fn(),
  },
});

describe('useSwipe', () => {
  afterEach(() => jest.restoreAllMocks());

  it('claims horizontal moves and pages forward on a swipe left, back on a swipe right', async () => {
    const responder = captureResponder();
    const page = setup();
    await renderHook(() => useSwipe(page));
    expect(responder().onMoveShouldSetPanResponder?.(EVENT, gesture({ dx: 30, dy: 2 }))).toBe(true);
    expect(responder().onMoveShouldSetPanResponder?.(EVENT, gesture({ dx: 5, dy: 30 }))).toBe(false);
    responder().onPanResponderRelease?.(EVENT, gesture({ dx: -80 }));
    expect(page.go).toHaveBeenLastCalledWith(1);
    responder().onPanResponderRelease?.(EVENT, gesture({ dx: 80 }));
    expect(page.go).toHaveBeenLastCalledWith(-1);
    responder().onPanResponderRelease?.(EVENT, gesture({ dx: 10 }));
    expect(page.go).toHaveBeenCalledTimes(2);
    expect(page.slide.settle).toHaveBeenCalledTimes(1);
  });

  it('leans with the finger from where it was picked up, and springs back where there is no page', async () => {
    const responder = captureResponder();
    const page = setup();
    page.canGo.mockImplementation((delta) => delta > 0);
    await renderHook(() => useSwipe(page));
    responder().onPanResponderGrant?.({ currentTarget: null } as unknown as GestureResponderEvent, gesture({}));
    responder().onPanResponderMove?.(EVENT, gesture({ dx: 12 }));
    responder().onPanResponderMove?.(EVENT, gesture({ dx: 90 }));
    expect(page.slide.follow).toHaveBeenLastCalledWith(78, false);
    responder().onPanResponderRelease?.(EVENT, gesture({ dx: 90 }));
    expect(page.go).not.toHaveBeenCalled();
    expect(page.slide.settle).toHaveBeenCalled();
  });

  it('calls the latest `go`, and mirrors in RTL', async () => {
    const responder = captureResponder();
    const first = setup();
    const latest = setup();
    const { rerender } = await renderHook((page: ReturnType<typeof setup>) => useSwipe(page), { initialProps: first });
    // Direction is read while rendering, so an RTL switch takes effect on the next render.
    jest.replaceProperty(I18nManager, 'isRTL', true);
    await rerender(latest);
    responder().onPanResponderRelease?.(EVENT, gesture({ dx: -80 }));
    expect(first.go).not.toHaveBeenCalled();
    expect(latest.go).toHaveBeenCalledWith(-1);
  });
});
