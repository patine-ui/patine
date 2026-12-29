import type React from 'react';
import type { KeyDownEvent, StyleProp, ViewStyle } from 'react-native';

import type { SwipeRow, SwipeWay } from '@/core/animation/swipe.types';
import type { ThemableProps, ValueOf } from '@/core/core.types';
import type { TextSize, Theme } from '@/core/theme/theme.types';
import type { SWIPE_SIDE } from './swipeable.constants';

export type SwipeSide = ValueOf<typeof SWIPE_SIDE>;

export interface SwipeAction {
  label: string;
  /** Drawn above the label */
  icon?: React.ReactNode;
  /** 'destructive' is red, 'primary' the theme's primary, 'default' a neutral gray. Default: 'default' */
  variant?: 'default' | 'primary' | 'destructive';
  /** A color of your own, over the variant's */
  color?: string;
  onPress: () => void;
}

export interface SwipeableRowProps extends ThemableProps {
  children: React.ReactNode;
  /** Revealed by swiping right (left in RTL), outermost first */
  leadingActions?: readonly SwipeAction[];
  /** Revealed by swiping left (right in RTL), outermost first: the first sits at the edge */
  trailingActions?: readonly SwipeAction[];
  /** A long swipe runs the outermost action on that side, as iOS Mail's delete does. Default: false */
  fullSwipe?: boolean;
  /** The row's own fill, which covers the actions. Default: the List's fill */
  backgroundColor?: string;
  /** It stays shut: no bars, hover or keys. Default: false */
  disabled?: boolean;
  /**
   * No bars at its ends, and it stays still under a mouse: nothing tells that it can be swiped. Only for a row whose actions have another way
   * in plain sight, such as a bin. Default: false
   */
  quiet?: boolean;
  /** Opened or closed by a swipe, a key or an action */
  onOpenChange?: (side: SwipeSide | null) => void;
  /** The outer view, for layout */
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export interface SwipeLook {
  /** An action's share of an open row */
  actionWidth: number;
  labelWidth: number;
  labelSize: TextSize;
  /** The neutral action's fill */
  neutral: keyof Theme['colors'];
  /** This near its side, a mouse can press what waits there; the button it presses is `tab` wide */
  edge: number;
  tab: number;
  /** The bar at each side that opens, from the row's edge */
  bar: number;
  chip: { width: number; height: number; alone: number; gap: number; inset: number };
}

export interface SwipeSideProps {
  row: SwipeRow;
  /** The side of the row it is at */
  way: SwipeWay;
  actions: readonly SwipeAction[];
  open: boolean;
  theme: Theme;
  /** The row's own corners, where they aren't the theme's */
  corner: ViewStyle | null;
  onRun: (action: SwipeAction) => void;
  onKeyDown: (event: KeyDownEvent, way: SwipeWay, index: number) => void;
  /** Hands over an action's view, for a key to focus */
  join: (way: SwipeWay, index: number) => (node: unknown) => void;
}

export interface SwipeActionProps extends Omit<SwipeSideProps, 'actions'> {
  action: SwipeAction;
  /** 0 the outermost */
  index: number;
  count: number;
}
