import { renderHook } from '@testing-library/react-native';
import { useSharedValue } from 'react-native-reanimated';

import { useReachStyle } from './useReachStyle';

const reached = async (at: number) =>
  (await renderHook(() => useReachStyle(useSharedValue(at), 1, 1.5, 'width'))).result.current as { width: string };

describe('useReachStyle', () => {
  it('fills only while the value goes along its own stretch', async () => {
    expect((await reached(0)).width).toBe('0%');
    expect((await reached(1.25)).width).toBe('50%');
    expect((await reached(3)).width).toBe('100%');
  });
});
