import { act, renderHook } from '@testing-library/react-native';

import { SIGNATURE_SPRINGS } from '@/core/animation/animation.constants';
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
    expect(await drawn(() => result.current.jumpTo(10, 80))).toEqual({ left: 10, width: 80 });
    expect(await drawn(() => result.current.reachFor(1))).toEqual({ left: 10, width: 84 });
    expect(await drawn(() => result.current.reachFor(-1))).toEqual({ left: 6, width: 84 });
    expect(await drawn(() => result.current.glideTo(90, 60))).toEqual({ left: 90, width: 60 });
  });
});
