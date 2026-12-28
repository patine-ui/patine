import { act, renderHook } from '@testing-library/react-native';

import * as feel from '@/core/animation/feel.utils';
import { lightTheme } from '@/core/theme/theme.constants';
import { useTouchFeedback } from './useTouchFeedback';

/** The last value `easeTo` sent this one to. */
const lastCall = (ease: jest.SpyInstance, value: unknown) => ease.mock.calls.filter(([v]) => v === value).pop();
const lastTarget = (ease: jest.SpyInstance, value: unknown) => lastCall(ease, value)?.[1];

describe('useTouchFeedback', () => {
  afterEach(() => jest.restoreAllMocks());

  it('fades the hover tint in, and out when disabled', async () => {
    const ease = jest.spyOn(feel, 'easeTo');
    const { result, rerender } = await renderHook(({ disabled }: { disabled: boolean }) => useTouchFeedback(lightTheme, disabled), {
      initialProps: { disabled: false },
    });
    const { hover } = result.current.feedback;
    await act(() => result.current.handlers.onHoverIn());
    expect(lastTarget(ease, hover)).toBe(1);
    await rerender({ disabled: true });
    expect(lastTarget(ease, hover)).toBe(0);
    await rerender({ disabled: false });
    await act(() => result.current.handlers.onHoverOut());
    expect(lastTarget(ease, hover)).toBe(0);
  });

  it('keeps the hover tint off while hover is turned off, and fades it out when it turns off', async () => {
    const ease = jest.spyOn(feel, 'easeTo');
    const { result, rerender } = await renderHook(({ hover }: { hover: boolean }) => useTouchFeedback(lightTheme, false, true, hover), {
      initialProps: { hover: true },
    });
    const { hover } = result.current.feedback;
    await act(() => result.current.handlers.onHoverIn());
    expect(lastTarget(ease, hover)).toBe(1);
    await rerender({ hover: false });
    expect(lastTarget(ease, hover)).toBe(0);
  });

  it('has no dim when press feedback is switched off, but still hovers', async () => {
    const ease = jest.spyOn(feel, 'easeTo');
    const { result } = await renderHook(() => useTouchFeedback(lightTheme, false, false));
    await act(() => result.current.handlers.onPressIn());
    expect(lastTarget(ease, result.current.feedback.press)).toBeUndefined();
    await act(() => result.current.handlers.onHoverIn());
    expect(lastTarget(ease, result.current.feedback.hover)).toBe(1);
  });

  it('dims while held, and not when switched off', async () => {
    const ease = jest.spyOn(feel, 'easeTo');
    const { result } = await renderHook(() => useTouchFeedback(lightTheme, false, true, true, true));
    const dim = result.current.feedback.press;
    await act(() => result.current.handlers.onPressIn());
    expect(result.current.pressed).toBe(true);
    expect(lastTarget(ease, dim)).toBe(1);
    await act(() => result.current.handlers.onPressOut());
    expect(result.current.pressed).toBe(false);
    // A quick tap holds the dim until it has shown, then fades it.
    expect(lastCall(ease, dim)?.[2]).toMatchObject({ delay: expect.any(Number) });
    expect(lastTarget(ease, dim)).toBe(0);

    const off = await renderHook(() => useTouchFeedback(lightTheme, false, false));
    await act(() => off.result.current.handlers.onPressIn());
    // Nothing is drawn for a press nobody asked to hear of.
    expect(off.result.current.pressed).toBe(false);
    expect(off.result.current.feedback.touched).toBe(false);
    expect(lastTarget(ease, off.result.current.feedback.press)).toBeUndefined();
  });

  it('has no dim when disabled', async () => {
    const ease = jest.spyOn(feel, 'easeTo');
    const { result } = await renderHook(() => useTouchFeedback(lightTheme, true));
    await act(() => result.current.handlers.onPressIn());
    expect(result.current.pressed).toBe(false);
    expect(lastTarget(ease, result.current.feedback.press)).toBeUndefined();
  });
});
