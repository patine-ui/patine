import { renderHook } from '@testing-library/react-native';

import { SIGNATURE_SPRINGS } from '@/core/animation/animation.constants';
import { useAwayStyle } from './useAwayStyle';

const style = async (away: boolean) => (await renderHook(() => useAwayStyle(away, 98, SIGNATURE_SPRINGS.snap))).result.current;

describe('useAwayStyle', () => {
  it('stands in place, or past the edge and undrawn', async () => {
    expect(await style(false)).toEqual({ opacity: 1, transform: [{ translateY: 0 }] });
    expect(await style(true)).toEqual({ opacity: 0, transform: [{ translateY: 98 }] });
  });
});
