import type { GestureResponderEvent, PanResponderCallbacks, PanResponderGestureState } from 'react-native';
import { PanResponder } from 'react-native';

import { REST_MS } from '@/core/core.constants';
import { createPanResponder } from './pan.utils';

const EVENT = {} as GestureResponderEvent;
const FLICK = { dx: -36, dy: 4, vx: -0.8, vy: 0.1 } as PanResponderGestureState;

describe('createPanResponder', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  const setup = () => {
    const create = jest.spyOn(PanResponder, 'create');
    const onRelease = jest.fn();
    const onMove = jest.fn();
    createPanResponder({ onPanResponderMove: onMove, onPanResponderRelease: onRelease });
    return {
      pan: create.mock.calls[0]?.[0] as PanResponderCallbacks,
      onMove,
      onRelease,
    };
  };

  it('keeps the speed of a flick, moved or only just claimed', () => {
    const { pan, onMove, onRelease } = setup();
    pan.onPanResponderGrant?.(EVENT, FLICK);
    pan.onPanResponderRelease?.(EVENT, FLICK);
    expect(onRelease).toHaveBeenLastCalledWith(EVENT, FLICK);
    jest.advanceTimersByTime(1000);
    pan.onPanResponderMove?.(EVENT, FLICK);
    expect(onMove).toHaveBeenCalledWith(EVENT, FLICK);
    jest.advanceTimersByTime(REST_MS);
    pan.onPanResponderRelease?.(EVENT, FLICK);
    expect(onRelease).toHaveBeenLastCalledWith(EVENT, FLICK);
  });

  it('lets go with no speed after a rest, where the finger is', () => {
    const { pan, onRelease } = setup();
    pan.onPanResponderGrant?.(EVENT, FLICK);
    pan.onPanResponderMove?.(EVENT, FLICK);
    jest.advanceTimersByTime(REST_MS + 1);
    pan.onPanResponderRelease?.(EVENT, FLICK);
    expect(onRelease).toHaveBeenCalledWith(EVENT, { ...FLICK, vx: 0, vy: 0 });
  });

  const at = (dx: number, dy: number, numberActiveTouches = 1) =>
    ({
      dx,
      dy,
      vx: 0,
      vy: 0,
      numberActiveTouches,
    }) as PanResponderGestureState;
  const claim = (touches = 1) => {
    const create = jest.spyOn(PanResponder, 'create');
    const onMove = jest.fn();
    createPanResponder({ onMoveShouldSetPanResponder: () => true, onPanResponderMove: onMove }, 6);
    const pan = create.mock.lastCall?.[0] as PanResponderCallbacks;
    pan.onStartShouldSetPanResponderCapture?.(EVENT, at(0, 0));
    pan.onMoveShouldSetPanResponder?.(EVENT, at(2, 45, touches));
    pan.onPanResponderGrant?.(EVENT, at(0, 0));
    return {
      pan,
      onMove,
    };
  };

  it('counts a quick finger from where it came down, less the slop, also when it rests there', () => {
    const { pan, onMove } = claim();
    expect(onMove).toHaveBeenLastCalledWith(EVENT, expect.objectContaining({ dx: 0, dy: 39 }));
    pan.onPanResponderMove?.(EVENT, at(0, 45));
    expect(onMove).toHaveBeenLastCalledWith(EVENT, expect.objectContaining({ dx: 0, dy: 84 }));
  });

  it('counts nothing for two fingers, nor for the next touch', () => {
    const two = claim(2);
    expect(two.onMove).not.toHaveBeenCalled();
    const { pan, onMove } = claim();
    onMove.mockClear();
    pan.onStartShouldSetPanResponderCapture?.(EVENT, at(0, 0));
    pan.onPanResponderGrant?.(EVENT, at(0, 0));
    pan.onPanResponderMove?.(EVENT, at(0, 10));
    expect(onMove.mock.calls).toEqual([[EVENT, at(0, 10)]]);
  });
});
