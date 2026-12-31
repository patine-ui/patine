import { renderHook } from '@testing-library/react-native';
import { useSharedValue } from 'react-native-reanimated';

import { useRevealStyles } from './useRevealStyles';

const styleAt = async (at: number) =>
  (await renderHook(() => useRevealStyles(useSharedValue(at), { from: 44, to: 264, offset: 88 }))).result.current;

describe('useRevealStyles', () => {
  it('shows one row in place when folded, and open is as high as its content', async () => {
    expect(await styleAt(0)).toMatchObject({ clip: { height: 44 }, content: { transform: [{ translateY: -88 }] } });
    expect((await styleAt(1)).clip).toMatchObject({ height: 'auto' });
    expect((await styleAt(0.5)).clip).toMatchObject({ height: 154 });
  });
});
