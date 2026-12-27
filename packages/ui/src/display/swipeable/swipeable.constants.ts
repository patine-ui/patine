import type { SwipeLook } from './swipeable.types';

export const SWIPE_SIDE = {
  leading: 'leading',
  trailing: 'trailing',
} as const;

export const SWIPE_LOOK: SwipeLook = {
  actionWidth: 76,
  labelWidth: 72,
  labelSize: 'sm',
  neutral: 'fill',
  edge: 40,
  tab: 44,
  bar: 6,
  chip: { width: 5, height: 13, alone: 24, gap: 3, inset: 3 },
};
