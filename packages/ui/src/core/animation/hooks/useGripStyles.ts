import type { ViewStyle } from 'react-native';

import { interpolateColor, type SharedValue, useAnimatedStyle } from 'react-native-reanimated';

import { webDeps } from '@/core/animation/feel.utils';

/** The dots of a grip, in points, and how they run together: `one` is where along the hold the bar takes over. */
export const GRIP = { column: 3, apart: 0.75, stretch: 1.1, rest: 0.6, one: { from: 0.55, over: 0.35 }, short: 0.8 } as const;

const clamp01 = (value: number) => {
  'worklet';
  return Math.min(1, Math.max(0, value));
};

/** Where a column of dots stands. It is given the values: a style never hears of one it only reads inside a function. */
const step = (side: number, hover: number, held: number) => {
  'worklet';
  const loose = 1 - held;
  return { transform: [{ translateX: side * (GRIP.column + GRIP.apart * hover * loose) * loose }] };
};

/** A grip whose two columns of dots step apart under a mouse, and pinch into one bar in the hand. */
export const useGripStyles = (
  { hover, held }: { hover: SharedValue<number>; held: SharedValue<number> },
  { rest, holding }: { rest: string; holding: string }
) => {
  const mark = useAnimatedStyle(
    () => ({ opacity: GRIP.rest + (1 - GRIP.rest) * clamp01(Math.max(hover.get(), held.get())) }),
    webDeps([hover, held])
  );
  const first = useAnimatedStyle(() => step(-1, hover.get(), held.get()), webDeps([hover, held]));
  const second = useAnimatedStyle(() => step(1, hover.get(), held.get()), webDeps([hover, held]));
  const dot = useAnimatedStyle(
    () => ({
      opacity: 1 - clamp01((held.get() - GRIP.one.from) / GRIP.one.over),
      backgroundColor: interpolateColor(clamp01(held.get()), [0, 1], [rest, holding]),
      transform: [{ scaleY: 1 + GRIP.stretch * held.get() }],
    }),
    webDeps([held, rest, holding])
  );
  const bar = useAnimatedStyle(
    () => ({
      opacity: clamp01((held.get() - GRIP.one.from) / GRIP.one.over),
      transform: [{ scaleY: GRIP.short + (1 - GRIP.short) * held.get() }],
    }),
    webDeps([held])
  );
  return {
    mark,
    first,
    second,
    dot,
    bar,
  } as unknown as Record<'mark' | 'first' | 'second' | 'dot' | 'bar', ViewStyle>;
};
