import { act, renderHook } from '@testing-library/react-native';
import { useSharedValue } from 'react-native-reanimated';

import { useReached } from './useReached';

it('says so once it is there, and only while it is asked', async () => {
  const onReach = jest.fn();
  const { result, rerender } = await renderHook(
    ({ on }: { on: boolean }) => {
      const value = useSharedValue(0.4);
      useReached(value, 1, on, onReach);
      return value;
    },
    { initialProps: { on: true } }
  );
  expect(onReach).not.toHaveBeenCalled();
  await act(async () => result.current.set(0.997));
  await rerender({ on: false });
  expect(onReach).not.toHaveBeenCalled();
  await rerender({ on: true });
  await rerender({ on: true });
  expect(onReach).toHaveBeenCalledTimes(1);
});
