import { renderHook } from '@testing-library/react-native';
import { useSharedValue } from 'react-native-reanimated';

import { usePulledStyle } from './usePulledStyle';
import { useZoomStyle } from './useZoomStyle';

describe('a picture pulled away', () => {
  it('goes with the finger and gets smaller, never past its limit', async () => {
    const { result } = await renderHook(
      ({ away }: { away: number }) =>
        useZoomStyle({
          scale: useSharedValue(2),
          x: useSharedValue(5),
          y: useSharedValue(10),
          pulled: useSharedValue(away),
          reach: 400,
          small: 0.8,
        }),
      { initialProps: { away: 800 } }
    );
    expect(result.current.transform).toEqual([{ translateX: 5 }, { translateY: 810 }, { scale: 1.6 }]);
  });

  it('thins what is behind it', async () => {
    const { result } = await renderHook(() => usePulledStyle(useSharedValue(1), useSharedValue(100), 400));
    expect(result.current.opacity).toBe(0.75);
  });
});
