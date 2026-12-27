import { act, renderHook } from '@testing-library/react-native';

import { withFeel } from '@/core/animation/feel.utils';
import { lightTheme } from '@/core/theme/theme.constants';
import { useLiftStyle } from './useLiftStyle';
import { usePressFeel } from './usePressFeel';
import { useSlideStyle } from './useSlideStyle';
import { useSpringPop } from './useSpringPop';
import { useSpringTo } from './useSpringTo';

let mockReduced = false;
jest.mock('./useReducedMotion', () => ({ useReducedMotion: () => mockReduced }));

const { snap } = lightTheme.motion.springs;
const LIFT = { rise: 2, lift: 0.02, give: 0.04, transform: [{ rotate: '5deg' }] };

const useThumb = ({ on, to }: { on: boolean; to: number }) => {
  const feel = usePressFeel(lightTheme);
  const style = useSlideStyle(useSpringTo(on ? 1 : 0, snap), feel, { from: 0, to, lean: 2, stretch: 0.1 });
  return {
    feel,
    style,
  };
};

describe('usePressFeel', () => {
  afterEach(() => {
    mockReduced = false;
  });

  it('rises under a mouse, gives while held, and keeps the view’s own transform', async () => {
    const { result, rerender } = await renderHook(() => {
      const feel = usePressFeel(lightTheme);
      const style = useLiftStyle(feel, LIFT);
      return {
        feel,
        style,
      };
    });
    await act(() => result.current.feel.handlers.onHoverIn());
    await rerender(undefined);
    expect(result.current.style.transform).toEqual([{ rotate: '5deg' }, { translateY: -2 }, { scale: 1.02 }]);
    await act(() => result.current.feel.handlers.onPressIn());
    await rerender(undefined);
    expect(result.current.style.transform).toEqual([{ rotate: '5deg' }, { translateY: -0 }, { scale: 0.96 }]);
  });

  it('holds still with reduce motion', async () => {
    mockReduced = true;
    const { result, rerender } = await renderHook(() => {
      const feel = usePressFeel(lightTheme);
      const style = useLiftStyle(feel, { lift: 0.02, give: 0.04 });
      return {
        feel,
        style,
      };
    });
    await act(() => result.current.feel.handlers.onPressIn());
    await rerender(undefined);
    expect(result.current.style.transform).toContainEqual({ scale: 1 });
  });

  it('is put down when it’s disabled under the mouse, and ignores it from then on', async () => {
    const { result, rerender } = await renderHook(({ off }: { off: boolean }) => usePressFeel(lightTheme, off), {
      initialProps: { off: false },
    });
    await act(() => result.current.handlers.onHoverIn());
    expect(result.current.hover.get()).toBe(1);
    await rerender({ off: true });
    expect(result.current.hover.get()).toBe(0);
    await act(() => result.current.handlers.onHoverIn());
    expect(result.current.hover.get()).toBe(0);
  });

  it('runs the caller’s handlers after its own', async () => {
    const { result } = await renderHook(() => usePressFeel(lightTheme));
    const onPressIn = jest.fn((_event: never) => expect(result.current.held.get()).toBe(1));
    const event = {} as never;
    await act(() => withFeel(result.current, { onPressIn }).onPressIn(event));
    expect(onPressIn).toHaveBeenCalledWith(event);
  });
});

describe('useSlideStyle', () => {
  const xOf = (style: { transform?: unknown }) => (style.transform as { translateX: number }[])[0]?.translateX;

  it.each([
    ['off, toward the end', false, 20, 2],
    ['on, back toward the start', true, 20, 18],
    ['on, right to left', true, -20, -18],
  ])('leans the way a press would send it: %s', async (_name, on, to, x) => {
    const props = { on, to };
    const { result, rerender } = await renderHook(useThumb, { initialProps: props });
    await act(() => result.current.feel.handlers.onHoverIn());
    await rerender(props);
    expect(xOf(result.current.style)).toBe(x);
  });
});

describe('useSpringPop', () => {
  it('is unseen and half size while off, whole while on', async () => {
    const { result, rerender } = await renderHook(({ on }: { on: boolean }) => useSpringPop(on, snap), { initialProps: { on: false } });
    expect(result.current).toEqual({ opacity: 0, transform: [{ scale: 0.5 }] });
    await rerender({ on: true });
    await rerender({ on: true });
    expect(result.current).toEqual({ opacity: 1, transform: [{ scale: 1 }] });
  });
});
