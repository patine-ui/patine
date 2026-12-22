import { renderHook } from '@testing-library/react-native';
import { useSharedValue } from 'react-native-reanimated';

import { useArcStyles } from './useArcStyles';
import { useFillStyle } from './useFillStyle';

const useBoth = (at: number) => {
  const value = useSharedValue(at);
  return {
    fill: useFillStyle(value),
    arcs: useArcStyles(value),
  };
};

// The spring goes a little past its end, which a bar or a ring must not show.
it.each([
  [-0.1, '0%', '-135deg', '45deg'],
  [0.25, '25%', '-45deg', '45deg'],
  [0.75, '75%', '45deg', '135deg'],
  [1.05, '100%', '45deg', '225deg'],
])('at %d a bar fills %s and a ring turns its halves to %s and %s', async (at, width, right, left) => {
  const { result } = await renderHook(() => useBoth(at));
  expect(result.current.fill).toEqual({ width });
  expect(result.current.arcs.right).toEqual({ transform: [{ rotate: right }] });
  expect(result.current.arcs.left).toEqual({ transform: [{ rotate: left }] });
});
