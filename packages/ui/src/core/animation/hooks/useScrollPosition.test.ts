import type { NativeScrollEvent, NativeSyntheticEvent } from 'react-native';

import { renderHook } from '@testing-library/react-native';
import * as Reanimated from 'react-native-reanimated';

import { useScrollPosition } from './useScrollPosition';

type Scroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => void;
const scrollTo = (onScroll: unknown, x: number, y: number) =>
  (onScroll as Scroll)({ nativeEvent: { contentOffset: { x, y } } } as NativeSyntheticEvent<NativeScrollEvent>);

describe('useScrollPosition', () => {
  // On a device the UI thread calls the worklet with the event itself; here the test does, through the same `onScroll`.
  beforeEach(() => {
    jest
      .spyOn(Reanimated, 'useAnimatedScrollHandler')
      .mockImplementation(
        ((worklet: (event: NativeScrollEvent) => void) => (e: NativeSyntheticEvent<NativeScrollEvent>) =>
          worklet(e.nativeEvent)) as unknown as typeof Reanimated.useAnimatedScrollHandler
      );
  });
  afterEach(() => jest.restoreAllMocks());

  it.each([
    ['on the UI thread', false],
    ['on the JS side, right to left', true],
  ])('follows the offset on its axis %s, and tells the latest listener', async (_where, rtl) => {
    const first = jest.fn();
    const listener = jest.fn();
    const { result, rerender } = await renderHook(
      ({ horizontal, onOffset }: { horizontal: boolean; onOffset: jest.Mock }) => useScrollPosition(horizontal, rtl, 20, onOffset),
      { initialProps: { horizontal: true, onOffset: first } }
    );
    expect(result.current.position.get()).toBe(20);
    await rerender({ horizontal: true, onOffset: listener });
    scrollTo(result.current.onScroll, 120, 40);
    expect(result.current.position.get()).toBe(120);
    expect(listener).toHaveBeenCalledWith(120);
    expect(first).not.toHaveBeenCalled();
    await rerender({ horizontal: false, onOffset: listener });
    scrollTo(result.current.onScroll, 10, 300);
    expect(result.current.position.get()).toBe(300);
  });
});
