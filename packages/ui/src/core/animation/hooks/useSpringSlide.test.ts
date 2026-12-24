import { I18nManager } from 'react-native';

import { act, renderHook } from '@testing-library/react-native';

import { SIGNATURE_SPRINGS } from '@/core/animation/animation.constants';
import { useSpringSlide } from './useSpringSlide';

// Held at its start, so the style shows where the content comes in from.
const mockSpringTo = jest.fn();
jest.mock('@/core/animation/feel.utils', () => ({
  ...jest.requireActual('@/core/animation/feel.utils'),
  springTo: (...args: unknown[]) => mockSpringTo(...args),
}));

const offsetFrom = async (side: number) => {
  const { result, rerender } = await renderHook(() => useSpringSlide(SIGNATURE_SPRINGS.snap));
  await act(() => result.current.from(side));
  await rerender(undefined);
  expect(mockSpringTo).toHaveBeenLastCalledWith(expect.anything(), 0, SIGNATURE_SPRINGS.snap);
  return (result.current.style.transform as unknown as [{ translateX: number }])[0].translateX;
};

describe('useSpringSlide', () => {
  afterEach(() => jest.restoreAllMocks());

  it('brings the next in from the right and the one before from the left', async () => {
    expect(await offsetFrom(1)).toBeGreaterThan(0);
    expect(await offsetFrom(-1)).toBeLessThan(0);
  });

  it('mirrors the sides right to left', async () => {
    jest.replaceProperty(I18nManager, 'isRTL', true);
    expect(await offsetFrom(1)).toBeLessThan(0);
  });

  it('leans with a finger, less when that side has nothing, and stays in sight', async () => {
    const { result, rerender } = await renderHook(() => useSpringSlide(SIGNATURE_SPRINGS.snap));
    const lean = async (dx: number, open: boolean) => {
      await act(() => result.current.follow(dx, open));
      await rerender(undefined);
      const { transform, opacity } = result.current.style;
      expect(opacity).toBeGreaterThan(0.25);
      return (transform as unknown as [{ translateX: number }])[0].translateX;
    };
    const open = await lean(-120, true);
    const shut = await lean(-120, false);
    expect(open).toBeLessThan(shut);
    expect(shut).toBeLessThan(0);
    await act(() => result.current.settle());
    expect(mockSpringTo).toHaveBeenLastCalledWith(expect.anything(), 0, SIGNATURE_SPRINGS.snap);
  });
});
