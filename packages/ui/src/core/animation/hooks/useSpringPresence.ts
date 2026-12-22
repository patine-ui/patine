import { useEffect, useRef, useState } from 'react';

import { useSharedValue } from 'react-native-reanimated';

import { ARRIVED_MS } from '@/core/animation/animation.constants';
import type { SpringPresence, SpringPresenceOptions } from '@/core/animation/animation.types';
import { afterPaint } from '@/core/animation/animation.utils';
import { springTo } from '@/core/animation/feel.utils';
import { isReducedMotion } from '@/core/animation/motion.utils';

/**
 * `usePresence` on a spring and the UI thread: mounts when `visible` turns on, springs in, and on hide leaves first and unmounts
 * after. Turned around half way it carries on from where it is, at the speed it has.
 */
export const useSpringPresence = ({ visible, spring, appear = true, onShown, onHidden }: SpringPresenceOptions): SpringPresence => {
  const [mounted, setMounted] = useState(visible);
  const progress = useSharedValue(visible && !appear ? 1 : 0);
  const latest = useRef({ visible, onShown, onHidden });
  latest.current = { visible, onShown, onHidden };

  useEffect(() => {
    if (visible && !mounted) {
      setMounted(true);
      return;
    }
    if (visible) {
      let arrived: ReturnType<typeof setTimeout> | undefined;
      // Once the mount is painted: started with it, a heavy one eats the opening frames.
      const cancel = afterPaint(() => {
        springTo(progress, 1, spring);
        // By the clock: a spring reports its end long after the eye sees it.
        arrived = setTimeout(() => latest.current.onShown?.(), isReducedMotion() ? 0 : ARRIVED_MS);
      });
      return () => {
        cancel();
        clearTimeout(arrived);
      };
    }
    if (!mounted) return;
    // Clamped, so it's gone the moment it's out of sight.
    springTo(progress, 0, spring, {
      clamp: true,
      onEnd: () => {
        if (latest.current.visible) return;
        setMounted(false);
        latest.current.onHidden?.();
      },
    });
  }, [mounted, progress, spring, visible]);

  return {
    mounted,
    progress,
  };
};
