import { useEffect, useRef } from 'react';
import type { ViewStyle } from 'react-native';

import { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';

import type { RollOptions } from '@/core/animation/animation.types';
import { springTo, webDeps } from '@/core/animation/feel.utils';
import { carried, lineAt, rollTo } from '@/core/animation/roll.utils';

/**
 * One wheel of a rolling number: `column` moves a column of the ten digits and a second 0 to `digit`, the way the number goes, and `fade`
 * brings in a `fresh` place and takes out a `leaving` one, which `onGone` then removes.
 */
export const useRoll = ({ digit, up, carry, fresh, leaving, height, spring, onGone }: RollOptions) => {
  const step = up ? 1 : -1;
  const start = fresh ? digit - step : digit;
  const at = useSharedValue(start);
  const there = useSharedValue(fresh ? 0 : 1);
  const goal = useRef(start);
  const latest = useRef({ up, onGone });
  latest.current = { up, onGone };

  useEffect(() => {
    const { up } = latest.current;
    const next = leaving ? goal.current + (up ? 1 : -1) : rollTo(goal.current, digit, up, at.get());
    if (next !== goal.current) {
      goal.current = next;
      springTo(at, next, spring);
    }
  }, [digit, leaving, spring, at]);

  useEffect(() => {
    springTo(there, leaving ? 0 : 1, spring, leaving ? { onEnd: () => latest.current.onGone?.() } : undefined);
  }, [leaving, spring, there]);

  const column = useAnimatedStyle(
    () => {
      const now = at.get();
      return { transform: [{ translateY: -lineAt(carry ? carried(now) : now) * height }] };
    },
    webDeps([at, carry, height])
  ) as unknown as ViewStyle;
  const fade = useAnimatedStyle(
    () => ({ opacity: Math.min(1, Math.max(0, carried(there.get()))) }),
    webDeps([there])
  ) as unknown as ViewStyle;

  return {
    column,
    fade,
  };
};
