import { act, renderHook } from '@testing-library/react-native';

import * as animation from '@/core/animation/animation.utils';
import * as motion from '@/core/animation/motion.utils';
import { lightTheme } from '@/core/theme/theme.constants';
import { useTouchFeedback } from './useTouchFeedback';

/** The last value `timing` was sent to for this animated value. */
const lastCall = (timing: jest.SpyInstance, value: unknown) => timing.mock.calls.filter(([v]) => v === value).pop();
const lastTarget = (timing: jest.SpyInstance, value: unknown) => lastCall(timing, value)?.[1];

describe('useTouchFeedback', () => {
  afterEach(() => jest.restoreAllMocks());

  it('fades the hover tint in, and out when disabled', async () => {
    const timing = jest.spyOn(animation, 'timing');
    const { result, rerender } = await renderHook(({ disabled }: { disabled: boolean }) => useTouchFeedback(lightTheme, disabled), {
      initialProps: { disabled: false },
    });
    const { hover } = result.current.feedback;
    await act(() => result.current.handlers.onHoverIn());
    expect(lastTarget(timing, hover)).toBe(1);
    await rerender({ disabled: true });
    expect(lastTarget(timing, hover)).toBe(0);
    await rerender({ disabled: false });
    await act(() => result.current.handlers.onHoverOut());
    expect(lastTarget(timing, hover)).toBe(0);
  });

  it('keeps the hover tint off while hover is turned off, and fades it out when it turns off', async () => {
    const timing = jest.spyOn(animation, 'timing');
    const { result, rerender } = await renderHook(
      ({ hover }: { hover: boolean }) => useTouchFeedback(lightTheme, false, true, false, hover),
      {
        initialProps: { hover: true },
      }
    );
    const { hover } = result.current.feedback;
    await act(() => result.current.handlers.onHoverIn());
    expect(lastTarget(timing, hover)).toBe(1);
    await rerender({ hover: false });
    expect(lastTarget(timing, hover)).toBe(0);
  });

  it('has no dim when press feedback is switched off, but still hovers', async () => {
    const timing = jest.spyOn(animation, 'timing');
    const { result } = await renderHook(() => useTouchFeedback(lightTheme, false, false));
    await act(() => result.current.handlers.onPressIn());
    expect(lastTarget(timing, result.current.feedback.press)).toBeUndefined();
    await act(() => result.current.handlers.onHoverIn());
    expect(lastTarget(timing, result.current.feedback.hover)).toBe(1);
  });

  it('dims while held, and not when switched off', async () => {
    const timing = jest.spyOn(animation, 'timing');
    const { result } = await renderHook(() => useTouchFeedback(lightTheme));
    const dim = result.current.feedback.press;
    await act(() => result.current.handlers.onPressIn());
    expect(result.current.pressed).toBe(true);
    expect(lastTarget(timing, dim)).toBe(1);
    await act(() => result.current.handlers.onPressOut());
    expect(result.current.pressed).toBe(false);
    // A quick tap holds the dim until it has shown, then fades it.
    expect(lastCall(timing, dim)?.[2]).toMatchObject({ delay: expect.any(Number) });
    expect(lastTarget(timing, dim)).toBe(0);

    const off = await renderHook(() => useTouchFeedback(lightTheme, false, false));
    await act(() => off.result.current.handlers.onPressIn());
    expect(off.result.current.pressed).toBe(true);
    expect(lastTarget(timing, off.result.current.feedback.press)).toBeUndefined();
  });

  it('shrinks while held and springs back with pressScale, except with reduce motion', async () => {
    const timing = jest.spyOn(animation, 'timing');
    const spring = jest.spyOn(animation, 'spring');
    const { result } = await renderHook(() => useTouchFeedback(lightTheme, false, true, true));
    const { pressScale } = result.current;
    await act(() => result.current.handlers.onPressIn());
    expect(lastTarget(timing, pressScale)).toBe(0.97);
    await act(() => result.current.handlers.onPressOut());
    expect(spring).toHaveBeenLastCalledWith(pressScale, 1, expect.anything());

    jest.spyOn(motion, 'isReducedMotion').mockReturnValue(true);
    const still = await renderHook(() => useTouchFeedback(lightTheme, false, true, true));
    await act(() => still.result.current.handlers.onPressIn());
    expect(lastTarget(timing, still.result.current.pressScale)).toBeUndefined();
  });

  it('has no dim when disabled', async () => {
    const timing = jest.spyOn(animation, 'timing');
    const { result } = await renderHook(() => useTouchFeedback(lightTheme, true));
    await act(() => result.current.handlers.onPressIn());
    expect(result.current.pressed).toBe(false);
    expect(lastTarget(timing, result.current.feedback.press)).toBeUndefined();
  });
});
