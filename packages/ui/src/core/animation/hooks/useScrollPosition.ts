import { useMemo, useRef } from 'react';
import type { NativeScrollEvent, NativeSyntheticEvent } from 'react-native';
import { Animated } from 'react-native';

import { USE_NATIVE_DRIVER } from '@/core/animation/animation.constants';

type ScrollEvent = NativeSyntheticEvent<NativeScrollEvent>;

/**
 * A scroll view's offset along one axis as an `Animated.Value`, driven on the native thread where it can be, so what
 * follows the scroll (a pager's dots) moves with the finger. Spread `onScroll` on an `Animated.ScrollView`; `listener`
 * gets every event on the JS side too. Right to left, sideways, only the JS side counts the same way on every platform (iOS
 * hands the native thread the distance from the row's start, and everyone else the offset from the left), so it drives there.
 */
export const useScrollPosition = (horizontal: boolean, rtl: boolean, offset: number, listener?: (event: ScrollEvent) => void) => {
  // A new value when the direction changes, already at `offset`: one the native thread drives loses what JS sets as it switches.
  // biome-ignore lint/correctness/useExhaustiveDependencies: `offset` is only where the value starts.
  const position = useMemo(() => new Animated.Value(offset), [horizontal, rtl]);
  const latest = useRef(listener);
  latest.current = listener;
  const onScroll = useMemo(
    () =>
      Animated.event<NativeScrollEvent>([{ nativeEvent: { contentOffset: horizontal ? { x: position } : { y: position } } }], {
        useNativeDriver: USE_NATIVE_DRIVER && !(horizontal && rtl),
        listener: (event) => latest.current?.(event as ScrollEvent),
      }),
    [horizontal, rtl, position]
  );
  return {
    position,
    onScroll,
  };
};
