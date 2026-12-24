import { useContext, useEffect } from 'react';

import { type SharedValue, useAnimatedReaction, useSharedValue } from 'react-native-reanimated';

import type { SpringShape } from '@/core/animation/animation.types';
import { onUI, settle, webDeps } from '@/core/animation/feel.utils';
import { useGlowStyle } from '@/core/animation/hooks/useGlowStyle';
import { ListRowContext } from '@/display/list/ListRowContext';

const without = (loose: SharedValue<readonly string[]>, id: string) => {
  'worklet';
  if (loose.get().includes(id)) loose.set(loose.get().filter((one) => one !== id));
};

/**
 * The line over a row in a List, which shows only between two rows at rest: this one says when it's loose, and hears of the one above.
 * ponytail: a bare ListItem beside it neither says nor hears, so a list that mixes them keeps that one line.
 */
export const useRowLine = (own: SharedValue<number>, spring: SpringShape, still: boolean) => {
  const { id, before, last, loose } = useContext(ListRowContext);
  const none = useSharedValue<readonly string[]>([]);
  const all = loose ?? none;
  const line = useSharedValue(1);
  useAnimatedReaction(
    () => own.get() === 1,
    (now, was) => {
      if (now === was) return;
      if (now) all.set([...all.get(), id]);
      else without(all, id);
    },
    webDeps([own, all, id])
  );
  useAnimatedReaction(
    () => (all.get().includes(id) || (before !== null && all.get().includes(before)) ? 0 : 1),
    (now, was) => {
      if (now !== was && !(was === null && now === 1)) settle(line, now, spring, { still });
    },
    webDeps([all, id, before, line, spring, still])
  );
  useEffect(() => () => onUI(without)(all, id), [all, id]);
  return {
    inList: loose !== null,
    first: before === null,
    last,
    lineStyle: useGlowStyle(line),
  };
};
