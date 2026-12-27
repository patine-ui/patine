import { renderHook } from '@testing-library/react-native';
import { useSharedValue } from 'react-native-reanimated';

import { useBreathStyle } from './useBreathStyle';

const styleAt = async (turn: number) =>
  (await renderHook(() => useBreathStyle(useSharedValue(turn), { peak: 0.5, reach: 0.25, min: 0.35 }))).result.current;

describe('useBreathStyle', () => {
  it('is bright and full size at its own turn, and rests dim at both ends of the loop', async () => {
    expect(await styleAt(0.5)).toMatchObject({ opacity: 1, transform: [{ scale: 1 }] });
    expect(await styleAt(0)).toMatchObject({ opacity: 0.35 });
    expect(await styleAt(1)).toMatchObject({ opacity: 0.35 });
  });
});
