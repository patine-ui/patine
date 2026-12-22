import { Animated } from 'react-native';

import { EASE_STANDARD, SPRING, USE_NATIVE_DRIVER } from './animation.constants';
import { afterPaint, catchValue, hoverTransition, spring, timing } from './animation.utils';
import * as motion from './motion.utils';

describe('animation utils', () => {
  afterEach(() => jest.restoreAllMocks());

  it('asks where a caught value is, then makes iOS answer now with a native call', () => {
    const calls: string[] = [];
    const value = new Animated.Value(40);
    jest.spyOn(value, 'stopAnimation').mockImplementation((done) => {
      calls.push('ask');
      done?.(40);
    });
    jest.spyOn(Animated.Value.prototype, 'setValue').mockImplementation(() => {
      calls.push('flush');
    });
    const onCaught = jest.fn();
    catchValue(value, onCaught);
    expect(calls).toEqual(['ask', 'flush']);
    expect(onCaught).toHaveBeenCalledWith(40);
  });

  it('times with the standard ease and the native driver by default', () => {
    const spy = jest.spyOn(Animated, 'timing');
    const value = new Animated.Value(0);
    timing(value, 1, { duration: 100 });
    expect(spy).toHaveBeenCalledWith(value, {
      toValue: 1,
      duration: 100,
      easing: EASE_STANDARD,
      delay: undefined,
      useNativeDriver: USE_NATIVE_DRIVER,
    });
  });

  it('lets layout animations opt out of the native driver', () => {
    const spy = jest.spyOn(Animated, 'timing');
    timing(new Animated.Value(0), 1, { duration: 100, native: false });
    expect(spy).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ useNativeDriver: false }));
  });

  it('springs with the native driver by default', () => {
    const spy = jest.spyOn(Animated, 'spring');
    const value = new Animated.Value(0);
    spring(value, 0, { bounciness: 4 });
    expect(spy).toHaveBeenCalledWith(value, {
      toValue: 0,
      bounciness: 4,
      speed: undefined,
      velocity: 0,
      delay: undefined,
      useNativeDriver: USE_NATIVE_DRIVER,
    });
  });

  it('springs with a preset, glide unless told otherwise', () => {
    const spy = jest.spyOn(Animated, 'spring');
    spring(new Animated.Value(0), 1);
    expect(spy).toHaveBeenLastCalledWith(expect.anything(), expect.objectContaining(SPRING.glide));
    spring(new Animated.Value(0), 1, { preset: 'pop' });
    expect(spy).toHaveBeenLastCalledWith(expect.anything(), expect.objectContaining(SPRING.pop));
  });

  it("leaves at a gesture's px/ms, which Animated takes per second", () => {
    let now = 0;
    jest.spyOn(Date, 'now').mockImplementation(() => now);
    const frames: (() => void)[] = [];
    jest.spyOn(globalThis, 'requestAnimationFrame').mockImplementation((cb) => frames.push(() => cb(now)));
    const value = new Animated.Value(100);
    const seen: number[] = [];
    value.addListener((e) => seen.push(e.value));
    spring(value, 0, { velocity: 2, native: false }).start();
    now += 1;
    frames.pop()?.();
    // 2 px/ms: a millisecond later it has moved about 2 px, still away from its target.
    expect(seen[seen.length - 1]).toBeGreaterThan(101.8);
    expect(seen[seen.length - 1]).toBeLessThan(102);
  });

  it('jumps to the end when reducing motion, whatever the velocity', () => {
    jest.spyOn(motion, 'isReducedMotion').mockReturnValue(true);
    const spy = jest.spyOn(Animated, 'spring');
    const timed = jest.spyOn(Animated, 'timing');
    spring(new Animated.Value(0), 1, { velocity: 5 });
    expect(spy).not.toHaveBeenCalled();
    expect(timed).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ toValue: 1, duration: 0 }));
  });

  it('eases shadow and lift only when asked, as on the web without reduce motion', () => {
    expect(hoverTransition(false, 200)).toEqual({});
    expect(hoverTransition(true, 200)).toMatchObject({ transitionProperty: 'box-shadow, transform', transitionDuration: '200ms' });
  });

  it('runs after the next frame is painted, unless cancelled', () => {
    const frames = new Map<number, (time: number) => void>();
    jest.spyOn(globalThis, 'requestAnimationFrame').mockImplementation((cb: (time: number) => void) => {
      frames.set(frames.size + 1, cb);
      return frames.size;
    });
    jest.spyOn(globalThis, 'cancelAnimationFrame').mockImplementation((id) => {
      if (id != null) frames.delete(id);
    });
    const runFrame = (id: number) => frames.get(id)?.(id * 16);

    const callback = jest.fn();
    afterPaint(callback);
    runFrame(1);
    expect(callback).not.toHaveBeenCalled();
    runFrame(2);
    expect(callback).toHaveBeenCalledTimes(1);

    const cancelled = jest.fn();
    const stop = afterPaint(cancelled);
    runFrame(3);
    stop();
    runFrame(4);
    expect(cancelled).not.toHaveBeenCalled();
  });
});
