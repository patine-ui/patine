import { renderHook } from '@testing-library/react-native';
import { useSharedValue } from 'react-native-reanimated';

import { useSpotStyle } from './useSpotStyle';

const GROW = { hover: 0.1, held: 0.25 };

describe('useSpotStyle', () => {
  it('places a thumb by its share of the pad, and grows it by the stronger of a hover and a hold', async () => {
    const { result } = await renderHook(() =>
      useSpotStyle(useSharedValue(0.25), { y: useSharedValue(0.5), hover: useSharedValue(1), held: useSharedValue(1), grow: GROW })
    );
    expect(result.current).toMatchObject({ left: '25%', top: '50%', transform: [{ scale: 1.25 }] });
  });

  it('leaves the height alone on a track', async () => {
    const { result } = await renderHook(() =>
      useSpotStyle(useSharedValue(1), { hover: useSharedValue(0), held: useSharedValue(0), grow: GROW })
    );
    expect(result.current).not.toHaveProperty('top');
  });
});
