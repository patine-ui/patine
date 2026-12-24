import { useLayoutEffect } from 'react';
import type { ViewStyle } from 'react-native';

import { type SharedValue, useAnimatedStyle, useSharedValue } from 'react-native-reanimated';

import type { CarryOptions } from '@/core/animation/animation.types';
import { springTo, webDeps } from '@/core/animation/feel.utils';
import { useSpringTo } from './useSpringTo';

/**
 * A row among rows that are being reordered: carried, it goes where the drag writes `offset` and grows a little; the others spring
 * `shift` away to make room. When the drag is over they are back at rest before the next paint, since the new order has moved them.
 */
export const useCarryStyle = ({
  shift,
  carried,
  moving,
  scale,
  spring,
}: CarryOptions): { offset: SharedValue<number>; style: ViewStyle } => {
  const offset = useSharedValue(0);
  const size = useSpringTo(carried ? scale : 1, spring);
  // A layout effect, so the browser never paints the new order with the old offsets.
  useLayoutEffect(() => {
    if (!moving) offset.set(0);
    else if (!carried) springTo(offset, shift, spring);
  }, [moving, carried, shift, offset, spring]);
  const style = useAnimatedStyle(
    () => ({ transform: [{ translateY: offset.get() }, { scale: size.get() }] }),
    webDeps([offset, size])
  ) as unknown as ViewStyle;
  return {
    offset,
    style,
  };
};
