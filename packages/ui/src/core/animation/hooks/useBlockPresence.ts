import type { LayoutChangeEvent, ViewStyle } from 'react-native';

import { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';

import type { BlockPresenceOptions } from '@/core/animation/animation.types';
import { webDeps } from '@/core/animation/feel.utils';
import { useSpringPresence } from './useSpringPresence';

/** How far above its place it lands from, in points, and how small, as a share of its size. */
const BLOCK_FROM = { y: -8, scale: 0.96 };
/** It shows from this share of the way in: leaving, it's gone before what's under it has moved up into its place. */
const SHOWN_FROM = 0.3;

/**
 * A block of a page that comes and goes, such as an alert: it lands from just above its place, and leaves with the room it took,
 * so what's under it moves up. Unmount it when `mounted` turns off.
 */
export const useBlockPresence = ({ visible, spring, appear, margin }: BlockPresenceOptions) => {
  const { mounted, progress } = useSpringPresence({ visible, spring, appear });
  const tall = useSharedValue(0);

  const style = useAnimatedStyle(
    () => {
      const at = Math.min(1, progress.get());
      const full = tall.get();
      return {
        opacity: Math.min(1, Math.max(0, (at - SHOWN_FROM) / (1 - SHOWN_FROM))),
        transform: [{ translateY: BLOCK_FROM.y * (1 - at) }, { scale: BLOCK_FROM.scale + (1 - BLOCK_FROM.scale) * at }],
        // Its own margin at rest and on the way in, where the room is there at once.
        marginBottom: visible ? margin : margin - (full + margin) * (1 - at),
      };
    },
    webDeps([progress, tall, visible, margin])
  ) as unknown as ViewStyle;

  return {
    mounted,
    style,
    onLayout: (e: LayoutChangeEvent) => tall.set(e.nativeEvent.layout.height),
  };
};
