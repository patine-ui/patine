import type { ViewStyle } from 'react-native';

export interface OutlineSize {
  width: number;
  height: number;
  /** Of its corners */
  radius: number;
}

const clamp = (value: number) => {
  'worklet';
  return Math.min(1, Math.max(0, value));
};

/**
 * How much of one of the eight parts of a rounded box's edge is drawn, when `progress` of the whole edge is. It starts where the top
 * leaves its left corner and goes clockwise: the even parts are the sides, the odd ones the corners.
 */
export const outlineShare = (part: number, progress: number, { width, height, radius }: OutlineSize) => {
  'worklet';
  const across = Math.max(0, width - 2 * radius);
  const down = Math.max(0, height - 2 * radius);
  const bend = (Math.PI * radius) / 2;
  const lengthOf = (i: number) => {
    'worklet';
    return i % 2 ? bend : i % 4 ? down : across;
  };
  const drawn = progress * (2 * across + 2 * down + 4 * bend);
  let before = 0;
  for (let i = 0; i < part; i++) before += lengthOf(i);
  const own = lengthOf(part);
  return own ? clamp((drawn - before) / own) : 0;
};

/** One side of the edge, as long as it is drawn so far. */
export const outlineSide = (part: number, share: number, size: OutlineSize, stroke: number): ViewStyle => {
  'worklet';
  const { width, height, radius } = size;
  const long = Math.max(0, (part % 4 ? height : width) - 2 * radius) * share;
  if (part % 4)
    return {
      top: part === 2 ? radius : height - radius - long,
      left: part === 2 ? width - stroke : 0,
      width: stroke,
      height: long,
    };
  return {
    top: part ? height - stroke : 0,
    left: part ? width - radius - long : radius,
    width: long,
    height: stroke,
  };
};

/** The window a corner shows through. */
export const outlineCorner = (part: number, share: number, { width, height, radius }: OutlineSize): ViewStyle => {
  'worklet';
  return {
    opacity: share > 0 ? 1 : 0,
    left: part < 4 ? width - radius : 0,
    top: part === 3 || part === 5 ? height - radius : 0,
    width: radius,
    height: radius,
  };
};

/** The quarter of a circle that turns into a corner's window, from out of sight behind it. */
export const outlineArc = (part: number, share: number, { radius }: OutlineSize): ViewStyle => {
  'worklet';
  return {
    left: part < 4 ? -radius : 0,
    top: part === 3 || part === 5 ? -radius : 0,
    width: 2 * radius,
    height: 2 * radius,
    borderRadius: radius,
    transform: [{ rotate: `${((part - 1) / 2 + share) * 90 - 45}deg` }],
  };
};
