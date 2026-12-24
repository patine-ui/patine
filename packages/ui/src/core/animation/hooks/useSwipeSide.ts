import type { ViewStyle } from 'react-native';

import { interpolateColor, useAnimatedStyle } from 'react-native-reanimated';

import { webDeps } from '@/core/animation/feel.utils';
import type { SwipeRow, SwipeWay } from '@/core/animation/swipe.types';
import { SWIPE, sheetOf } from '@/core/animation/swipe.utils';

const clamp01 = (value: number) => {
  'worklet';
  return Math.min(1, Math.max(0, value));
};

/** One side of a swiped row: the bar that says it opens, and the chips it becomes under a mouse. */
export const useSwipeSide = (row: SwipeRow, way: SwipeWay, { rest, holding }: { rest: string; holding: string }) => {
  const { x, held, still } = row;
  const near = way > 0 ? row.near.left : row.near.right;
  const bar = useAnimatedStyle(
    () => {
      const by = clamp01(near.get());
      const hand = held.get();
      return {
        opacity: (0.45 + 0.55 * clamp01(hand)) * (1 - by) * (1 - clamp01(Math.abs(x.get()) / 14)),
        backgroundColor: interpolateColor(clamp01(hand), [0, 1], [rest, holding]),
        transform: [{ scaleY: 0.7 + 0.5 * by - 0.3 * hand }],
      };
    },
    webDeps([near, held, x, rest, holding])
  );
  const chips = useAnimatedStyle(
    () => {
      const pulled = Math.max(0, x.get() * way);
      // The row doesn't draw back with reduce motion, so the chips come up on it.
      const seen = still ? Math.max(clamp01(near.get()), clamp01((pulled - 4) / 6)) : clamp01((pulled - 4) / 6);
      return {
        opacity: seen * (1 - clamp01((pulled - SWIPE.near) / 20)),
        transform: [{ scaleX: 1 + 0.6 * clamp01((pulled - SWIPE.lean) / 5) }],
      };
    },
    webDeps([x, way, still, near])
  );
  return {
    bar,
    chips,
  } as unknown as Record<'bar' | 'chips', ViewStyle>;
};

/** One action's sheet, and the label on it. */
export const useSwipeSheet = ({ x, arm, size }: SwipeRow, way: SwipeWay, index: number, count: number) => {
  const sheet = useAnimatedStyle(
    () => {
      const at = sheetOf(index, count, Math.max(0, x.get() * way), arm.get(), size.get().width, way);
      return {
        opacity: at.shown,
        transform: [{ translateX: at.x }],
      };
    },
    webDeps([x, arm, size, way, index, count])
  );
  const label = useAnimatedStyle(
    () => {
      const at = sheetOf(index, count, Math.max(0, x.get() * way), arm.get(), size.get().width, way);
      return {
        opacity: at.ink,
        transform: [{ translateX: at.label }, { scale: at.scale }],
      };
    },
    webDeps([x, arm, size, way, index, count])
  );
  return {
    sheet,
    label,
  } as unknown as Record<'sheet' | 'label', ViewStyle>;
};
