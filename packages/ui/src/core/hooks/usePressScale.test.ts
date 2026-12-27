import { renderHook } from '@testing-library/react-native';

import * as feel from '@/core/animation/feel.utils';
import * as motion from '@/core/animation/motion.utils';
import { usePressScale } from './usePressScale';

describe('usePressScale', () => {
  afterEach(() => jest.restoreAllMocks());

  it('shrinks while held and springs back, a quick tap only once it has shown', async () => {
    const ease = jest.spyOn(feel, 'easeTo');
    const spring = jest.spyOn(feel, 'springTo');
    const { result } = await renderHook(usePressScale);
    const { scale, onPressIn, onPressOut } = result.current;
    onPressIn();
    expect(ease).toHaveBeenLastCalledWith(scale, 0.97, expect.anything());
    onPressOut();
    expect(spring).toHaveBeenLastCalledWith(scale, 1, expect.anything(), { delay: expect.any(Number) });
    expect(spring.mock.lastCall?.[3]?.delay).toBeGreaterThan(0);
  });

  it('holds still with reduce motion', async () => {
    jest.spyOn(motion, 'isReducedMotion').mockReturnValue(true);
    const ease = jest.spyOn(feel, 'easeTo');
    const { result } = await renderHook(usePressScale);
    result.current.onPressIn();
    expect(ease).not.toHaveBeenCalled();
  });
});
