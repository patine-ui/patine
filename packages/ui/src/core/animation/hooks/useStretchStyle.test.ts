import { renderHook } from '@testing-library/react-native';

import { SIGNATURE_SPRINGS } from '@/core/animation/animation.constants';
import * as motion from '@/core/animation/motion.utils';
import { useStretchStyle } from './useStretchStyle';

const band = { start: 0.25, end: 1, spring: SIGNATURE_SPRINGS.snap };

describe('useStretchStyle', () => {
  afterEach(() => jest.restoreAllMocks());

  it('starts closed at its start', async () => {
    const { result } = await renderHook(() => useStretchStyle({ ...band, rtl: false }));
    expect(result.current).toMatchObject({ left: '25%', right: '75%' });
  });

  it('runs from the right, right to left', async () => {
    const { result } = await renderHook(() => useStretchStyle({ ...band, rtl: true }));
    expect(result.current).toMatchObject({ right: '25%', left: '75%' });
  });

  it('is at full length at once with reduced motion', async () => {
    jest.spyOn(motion, 'isReducedMotion').mockReturnValue(true);
    const { result, rerender } = await renderHook(() => useStretchStyle({ ...band, rtl: false }));
    await rerender({});
    expect(result.current).toMatchObject({ left: '25%', right: '0%' });
  });
});
