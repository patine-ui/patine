import { useCallback, useRef } from 'react';
import type { NativeScrollEvent, NativeSyntheticEvent, ScrollViewProps } from 'react-native';

import { type SharedValue, useAnimatedScrollHandler, useSharedValue } from 'react-native-reanimated';

import { onJS, webDeps } from '@/core/animation/feel.utils';
import { IS_WEB } from '@/core/core.constants';

/**
 * A scroll view's offset along one axis, followed on the UI thread where it can be, so what goes with the scroll (a pager's
 * dots) moves with the finger. Spread `onScroll` on a `FeelScrollView`; `listener` gets every offset on the JS side too.
 * Right to left, sideways, only the JS side counts the same way on every platform (iOS hands the UI thread the distance
 * from the row's start, and everyone else the offset from the left), so it drives there, as it does in a browser's one thread.
 */
export const useScrollPosition = (
  horizontal: boolean,
  rtl: boolean,
  offset: number,
  listener?: (offset: number) => void
): { position: SharedValue<number>; onScroll: ScrollViewProps['onScroll'] } => {
  const position = useSharedValue(offset);
  const latest = useRef(listener);
  latest.current = listener;
  const report = useCallback((at: number) => latest.current?.(at), []);
  const follow = useAnimatedScrollHandler(
    (event) => {
      const at = horizontal ? event.contentOffset.x : event.contentOffset.y;
      position.set(at);
      onJS(report)(at);
    },
    webDeps([horizontal, position, report])
  );
  const track = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { x, y } = event.nativeEvent.contentOffset;
    const at = horizontal ? x : y;
    position.set(at);
    report(at);
  };
  return {
    position,
    onScroll: IS_WEB || (horizontal && rtl) ? track : (follow as unknown as ScrollViewProps['onScroll']),
  };
};
