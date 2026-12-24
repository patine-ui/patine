import { act, renderHook } from '@testing-library/react-native';

import { SIGNATURE_SPRINGS } from '@/core/animation/animation.constants';
import { useCarryStyle } from './useCarryStyle';

const mockSpringTo = jest.fn();
jest.mock('@/core/animation/feel.utils', () => ({
  ...jest.requireActual('@/core/animation/feel.utils'),
  springTo: (...args: unknown[]) => mockSpringTo(...args),
}));

const { snap } = SIGNATURE_SPRINGS;
const REST = { shift: 0, carried: false, moving: false, scale: 1.02, spring: snap };

describe('useCarryStyle', () => {
  beforeEach(() => mockSpringTo.mockClear());

  it('springs a row out of the way, and has it at rest once the drag is over', async () => {
    const { result, rerender } = await renderHook(useCarryStyle, { initialProps: REST });
    await rerender({ ...REST, moving: true, shift: -50 });
    const { offset } = result.current;
    expect(mockSpringTo).toHaveBeenLastCalledWith(offset, -50, snap);
    await act(() => offset.set(-50));
    await rerender(REST);
    expect(offset.get()).toBe(0);
  });

  it('leaves the carried row to the drag', async () => {
    const { result, rerender } = await renderHook(useCarryStyle, { initialProps: REST });
    await rerender({ ...REST, moving: true, carried: true });
    const { offset } = result.current;
    expect(mockSpringTo).not.toHaveBeenCalledWith(offset, expect.anything(), snap);
    await act(() => offset.set(80));
    await rerender({ ...REST, moving: true, carried: true });
    expect(offset.get()).toBe(80);
  });
});
