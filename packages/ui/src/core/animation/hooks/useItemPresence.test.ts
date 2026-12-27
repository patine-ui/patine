import { act, renderHook } from '@testing-library/react-native';

import { lightTheme } from '@/core/theme/theme.constants';
import { useItemPresence } from './useItemPresence';
import { useShake } from './useShake';

const { snap, bounce } = lightTheme.motion.springs;
const mockSpring = jest.fn();
jest.mock('@/core/animation/feel.utils', () => {
  const actual = jest.requireActual('@/core/animation/feel.utils');
  return {
    ...actual,
    springTo: (...args: unknown[]) => {
      mockSpring(...args);
      actual.springTo(...args);
    },
  };
});

beforeEach(() => mockSpring.mockClear());

describe('useItemPresence', () => {
  it('gives its room and its gap back as it leaves, then says it is gone', async () => {
    jest.useFakeTimers();
    const onGone = jest.fn();
    const { result, rerender } = await renderHook(
      ({ leaving }: { leaving: boolean }) => useItemPresence({ fresh: false, leaving, gap: 6, spring: snap, onGone }),
      { initialProps: { leaving: false } }
    );
    expect(result.current.style).toEqual({ opacity: 1, transform: [{ scale: 1 }] });
    await act(() => result.current.onLayout({ nativeEvent: { layout: { width: 80 } } } as never));
    await rerender({ leaving: true });
    await rerender({ leaving: true });
    expect(result.current.style).toMatchObject({ opacity: 0, width: 0, marginEnd: -6 });
    await act(() => jest.runAllTimers());
    expect(onGone).toHaveBeenCalledTimes(1);
    jest.useRealTimers();
  });
});

describe('useShake', () => {
  it('knocks once for each new error, not for the one it mounts with, nor as it clears', async () => {
    const { rerender } = await renderHook(({ cause }: { cause?: string }) => useShake(cause, bounce), {
      initialProps: { cause: 'Wrong code' } as { cause?: string },
    });
    await rerender({ cause: 'Wrong code' });
    await rerender({ cause: undefined });
    expect(mockSpring).not.toHaveBeenCalled();
    await rerender({ cause: 'Wrong code' });
    await rerender({ cause: 'Wrong code' });
    expect(mockSpring).toHaveBeenCalledTimes(1);
  });
});
