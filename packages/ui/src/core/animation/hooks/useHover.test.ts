import { renderHook } from '@testing-library/react-native';

import { useHover } from './useHover';

jest.mock('@/core/core.constants', () => ({
  ...jest.requireActual('@/core/core.constants'),
  IS_WEB: true,
}));
jest.mock('react-native-reanimated', () => {
  const { useRef } = jest.requireActual('react');
  return {
    useSharedValue: (initial: number) => {
      const value = useRef(initial);
      return useRef({
        get: () => value.current,
        set: (to: number) => {
          value.current = to;
        },
      }).current;
    },
    withSpring: (to: number) => to,
  };
});

const MOUSE = { nativeEvent: { pointerType: 'mouse' } };

it('lights up for a mouse and goes out when it leaves', async () => {
  const { result } = await renderHook(() => useHover());
  result.current.hoverProps.onPointerEnter?.(MOUSE);
  expect(result.current.hover.get()).toBe(1);
  result.current.hoverProps.onPointerLeave?.();
  expect(result.current.hover.get()).toBe(0);
});

it('goes out when it is disabled under the mouse', async () => {
  const { result, rerender } = await renderHook(({ disabled }: { disabled: boolean }) => useHover(disabled), {
    initialProps: { disabled: false },
  });
  result.current.hoverProps.onPointerEnter?.(MOUSE);
  await rerender({ disabled: true });
  expect(result.current.hover.get()).toBe(0);
  expect(result.current.hoverProps).toEqual({});
});
