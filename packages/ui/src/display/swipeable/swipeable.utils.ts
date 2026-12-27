import type { ViewStyle } from 'react-native';

import type { SwipeWay } from '@/core/animation/swipe.types';
import type { Theme } from '@/core/theme/theme.types';
import { SWIPE_LOOK, SWIPE_SIDE } from './swipeable.constants';
import type { SwipeAction, SwipeSide } from './swipeable.types';

/** The side of the row a reading side is on: 1 the left. */
export const wayOf = (side: SwipeSide | null, rtl: boolean): SwipeWay | 0 =>
  side === null ? 0 : (side === SWIPE_SIDE.leading) === rtl ? -1 : 1;

/** The reading side at a side of the row. */
export const sideOf = (way: SwipeWay | 0, rtl: boolean): SwipeSide | null =>
  way === 0 ? null : way > 0 === rtl ? SWIPE_SIDE.trailing : SWIPE_SIDE.leading;

/** What a mouse `x` points across a row `width` wide is nearer to: a side with something in it, and whether it's on that very edge. */
export const nearestSide = (x: number, width: number, left: number, right: number): { way: SwipeWay | 0; close: boolean } => {
  const nearer: SwipeWay = x < width / 2 ? 1 : -1;
  const holds = (way: SwipeWay) => (way > 0 ? left : right) > 0;
  const other: SwipeWay = nearer > 0 ? -1 : 1;
  const way = holds(nearer) ? nearer : holds(other) ? other : 0;
  return {
    way,
    close: way === nearer && Math.min(x, width - x) < SWIPE_LOOK.edge,
  };
};

/** The action a key leads to from the one at `index` of `count`, as they stand from left to right; null past either end. */
export const nextAction = (index: number, count: number, step: 1 | -1, way: SwipeWay) => {
  // The outermost, 0, is at the left of a left side and at the right of a right one.
  const next = index + step * way;
  return next >= 0 && next < count ? next : null;
};

/** An action's fill: its own color, or the theme's for its variant. */
export const getActionFill = (action: SwipeAction, colors: Theme['colors']) =>
  action.color ??
  (action.variant === 'destructive' ? colors.danger : action.variant === 'primary' ? colors.primary : colors[SWIPE_LOOK.neutral]);

/**
 * The icon and label color that reads on an action's fill: the theme's pair for its own fills (light ones in dark mode), white
 * on an app's own color.
 */
export const getActionContent = (action: SwipeAction, colors: Theme['colors']) =>
  action.color
    ? colors.onMedia
    : action.variant === 'destructive'
      ? colors.onDanger
      : action.variant === 'primary'
        ? colors.onPrimary
        : colors.text;

/** An action's chip: its color, or a handle's for a neutral one, whose fill hardly shows on the page. One alone is a longer mark. */
export const getChip = (action: SwipeAction, alone: boolean, colors: Theme['colors']): ViewStyle => ({
  height: alone ? SWIPE_LOOK.chip.alone : SWIPE_LOOK.chip.height,
  backgroundColor: action.color || (action.variant ?? 'default') !== 'default' ? getActionFill(action, colors) : colors.handle,
});

/** An action's sheet: its color, over the next one in. */
export const getSheet = (action: SwipeAction, index: number, count: number, colors: Theme['colors']): ViewStyle => ({
  backgroundColor: getActionFill(action, colors),
  zIndex: count - index,
});

/** The corners the app gives the row, for every layer of it to share. */
export const cornerOf = (style: ViewStyle | null | undefined): ViewStyle | null =>
  style?.borderRadius === undefined ? null : { borderRadius: style.borderRadius };

/** What in a row takes the keyboard and leaves it its arrows: a link or a button. */
const HOLDS_KEYS = ['a[href]', 'button', '[role="button"]'].map((one) => `${one}:not([tabindex="-1"])`).join();

/** The row's own link or button on the web, if it has one. */
export const insideOf = (front: unknown) =>
  (front as { querySelector?: (selector: string) => unknown } | null)?.querySelector?.(HOLDS_KEYS) ?? null;

/** A ring in the action's own ink. */
export const edgeOf = (color: string, theme: Theme): ViewStyle => ({
  borderColor: color,
  borderRadius: theme.radius.sm,
});
