import { renderHook } from '@testing-library/react-native';

import { springTo } from '@/core/animation/feel.utils';
import { useShiftFrom } from './useShiftFrom';

jest.mock('@/core/animation/feel.utils', () => ({
  ...jest.requireActual('@/core/animation/feel.utils'),
  springTo: jest.fn(),
}));

const SPRING = { stiffness: 300, damping: 30, mass: 1 };

describe('useShiftFrom', () => {
  it('springs home on each new order that moved it, and only then', async () => {
    const { rerender } = await renderHook(({ shift, order }: { shift: number; order: number }) => useShiftFrom(shift, order, SPRING), {
      initialProps: { shift: 0, order: 0 },
    });
    expect(springTo).not.toHaveBeenCalled();
    await rerender({ shift: 48, order: 1 });
    await rerender({ shift: 48, order: 1 });
    expect(springTo).toHaveBeenCalledTimes(1);
    expect(springTo).toHaveBeenCalledWith(expect.anything(), 0, SPRING);
    await rerender({ shift: 48, order: 2 });
    expect(springTo).toHaveBeenCalledTimes(2);
  });
});
