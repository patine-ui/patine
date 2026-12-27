import { useEffect, useRef } from 'react';
import type { LayoutChangeEvent, ViewStyle } from 'react-native';

import { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';

import type { ItemPresenceOptions } from '@/core/animation/animation.types';
import { springTo, webDeps } from '@/core/animation/feel.utils';

/** Where an item grows in from, and how small it gets as it goes, as a share of its size. */
const ITEM_FROM = 0.5;

/**
 * An item of a row that comes and goes: a `fresh` one pops in from half size, and a `leaving` one shrinks away with the room it
 * took, so the ones after it close up. `onGone` then takes it out of the list.
 */
export const useItemPresence = ({ fresh, leaving, gap, spring, onGone }: ItemPresenceOptions) => {
  const at = useSharedValue(fresh ? 0 : 1);
  const width = useSharedValue(0);
  const latest = useRef(onGone);
  latest.current = onGone;

  useEffect(() => {
    // Clamped on the way out, so it's gone the moment it's out of sight.
    if (leaving) springTo(at, 0, spring, { clamp: true, onEnd: () => latest.current() });
    else springTo(at, 1, spring);
  }, [at, leaving, spring]);

  const style = useAnimatedStyle(
    () => {
      const now = at.get();
      const look = {
        opacity: Math.min(1, Math.max(0, leaving ? now : now * 2)),
        transform: [{ scale: ITEM_FROM + (1 - ITEM_FROM) * now }],
      };
      return leaving ? { ...look, width: width.get() * now, marginEnd: -gap * (1 - now) } : look;
    },
    webDeps([at, width, leaving, gap])
  ) as unknown as ViewStyle;

  return {
    style,
    onLayout: (e: LayoutChangeEvent) => {
      if (!leaving) width.set(e.nativeEvent.layout.width);
    },
  };
};
