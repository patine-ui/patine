import { act, renderHook } from '@testing-library/react-native';

import { SIGNATURE_SPRINGS } from '@/core/animation/animation.constants';
import * as feel from '@/core/animation/feel.utils';
import * as motion from '@/core/animation/motion.utils';
import { useTick } from './useTick';

describe('useTick', () => {
  afterEach(() => jest.restoreAllMocks());

  it('springs back after each tick, and holds still with reduced motion', async () => {
    const spring = jest.spyOn(feel, 'springTo').mockImplementation(() => {});
    const { result } = await renderHook(() => useTick(SIGNATURE_SPRINGS.snap));
    await act(() => result.current.tick());
    expect(spring).toHaveBeenCalledWith(expect.anything(), 0, SIGNATURE_SPRINGS.snap);
    jest.spyOn(motion, 'isReducedMotion').mockReturnValue(true);
    await act(() => result.current.tick());
    expect(spring).toHaveBeenCalledTimes(1);
  });
});
