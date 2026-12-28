import { useEffect, useMemo, useRef } from 'react';
import type { ViewStyle } from 'react-native';

import { type SharedValue, useAnimatedStyle, useSharedValue } from 'react-native-reanimated';

import type { SpringShape } from '@/core/animation/animation.types';
import { springTo, webDeps } from '@/core/animation/feel.utils';
import { type OutlineSize, outlineArc, outlineCorner, outlineShare, outlineSide } from '@/core/animation/outline.utils';
import { useSpringTo } from './useSpringTo';

export interface OutlineOptions extends OutlineSize {
  /** How much of the edge is drawn, 0 to 1 */
  progress: number;
  /** What the box is at. Its size springs as this changes; any other change of size, such as a window's, it follows at once */
  at: string;
  spring: SpringShape;
}

export interface Outline {
  width: SharedValue<number>;
  height: SharedValue<number>;
  radius: SharedValue<number>;
  progress: SharedValue<number>;
}

const sizeOf = ({ width, height, radius }: Outline): OutlineSize => {
  'worklet';
  return {
    width: width.get(),
    height: height.get(),
    radius: radius.get(),
  };
};

/** A line that runs round a rounded box, and the box's own size, which it keeps to at every frame. Draw it with `OutlineLine`. */
export const useOutline = ({ width: toWidth, height: toHeight, radius: toRadius, progress: to, at, spring }: OutlineOptions) => {
  const width = useSharedValue(toWidth);
  const height = useSharedValue(toHeight);
  const radius = useSharedValue(toRadius);
  const progress = useSpringTo(to, spring);
  const last = useRef(at);
  useEffect(() => {
    const moves = last.current !== at;
    last.current = at;
    const go = (value: SharedValue<number>, target: number) => (moves ? springTo(value, target, spring) : value.set(target));
    go(width, toWidth);
    go(height, toHeight);
    go(radius, toRadius);
  }, [at, toWidth, toHeight, toRadius, spring, width, height, radius]);
  const outline: Outline = useMemo(
    () => ({
      width,
      height,
      radius,
      progress,
    }),
    [width, height, radius, progress]
  );
  const box = useAnimatedStyle(
    () => {
      const size = sizeOf(outline);
      return {
        width: size.width,
        height: size.height,
        borderRadius: size.radius,
      };
    },
    webDeps([width, height, radius])
  ) as unknown as ViewStyle;
  return {
    outline,
    box,
  };
};

const depsOf = ({ width, height, radius, progress }: Outline) => [width, height, radius, progress];

/** One side of the line: an even part of it. */
export const useOutlineSide = (outline: Outline, part: number, stroke: number) =>
  useAnimatedStyle(
    () => {
      const size = sizeOf(outline);
      return outlineSide(part, outlineShare(part, outline.progress.get(), size), size, stroke);
    },
    webDeps([...depsOf(outline), part, stroke])
  ) as unknown as ViewStyle;

/** One corner of it, an odd part: the window, and the arc that turns into it. */
export const useOutlineCorner = (outline: Outline, part: number) => {
  const deps = webDeps([...depsOf(outline), part]);
  const corner = useAnimatedStyle(() => {
    const size = sizeOf(outline);
    return outlineCorner(part, outlineShare(part, outline.progress.get(), size), size);
  }, deps) as unknown as ViewStyle;
  const arc = useAnimatedStyle(() => {
    const size = sizeOf(outline);
    return outlineArc(part, outlineShare(part, outline.progress.get(), size), size);
  }, deps) as unknown as ViewStyle;
  return {
    corner,
    arc,
  };
};
