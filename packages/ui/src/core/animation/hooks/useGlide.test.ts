import { act, renderHook } from '@testing-library/react-native';

import { SIGNATURE_SPRINGS } from '@/core/animation/animation.constants';
import * as feel from '@/core/animation/feel.utils';
import { useGlide } from './useGlide';

describe('useGlide', () => {
  it('sits on its item, and reaches toward the one under the mouse on either side', async () => {
    const { result, rerender } = await renderHook(() =>
      useGlide({ spring: SIGNATURE_SPRINGS.snap, keys: { place: 'left', length: 'width' }, reach: 4 })
    );
    const drawn = async (move: () => void) => {
      await act(move);
      await rerender(undefined);
      return result.current.style;
    };
    expect(await drawn(() => result.current.jumpTo(10, 80))).toMatchObject({ left: 10, width: 80 });
    expect(await drawn(() => result.current.reachFor(1))).toMatchObject({ left: 10, width: 84 });
    expect(await drawn(() => result.current.reachFor(-1))).toMatchObject({ left: 6, width: 84 });
    expect(await drawn(() => result.current.glideTo(90, 60))).toMatchObject({ left: 90, width: 60 });
  });

  it('leads with the edge in front, and the one left behind takes the trailing spring', async () => {
    const { snap, heavy } = SIGNATURE_SPRINGS;
    const { result } = await renderHook(() => useGlide({ spring: snap, trail: heavy, keys: { place: 'left', length: 'width' }, reach: 4 }));
    const { start, end } = result.current;
    const moves = jest.spyOn(feel, 'springTo');
    const springOf = (edge: unknown) => moves.mock.calls.find(([value]) => value === edge)?.[2];
    await act(() => result.current.jumpTo(10, 80));
    await act(() => result.current.glideTo(90, 80));
    expect([springOf(start), springOf(end)]).toEqual([heavy, snap]);
    moves.mockClear();
    await act(() => result.current.glideTo(10, 80));
    expect([springOf(start), springOf(end)]).toEqual([snap, heavy]);
  });
});
