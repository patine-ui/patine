import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ViewStyle } from 'react-native';

import { ReduceMotion, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { DURATION } from '@/core/animation/animation.constants';
import type { SidePanelOptions } from '@/core/animation/animation.types';
import { afterPaint } from '@/core/animation/animation.utils';
import { FEEL_EASE, holdAt, onJS, settle, webDeps } from '@/core/animation/feel.utils';
import { useCalls } from './useCalls';
import { useDragGesture } from './useDragGesture';
import { useReached } from './useReached';
import { useReducedMotion } from './useReducedMotion';

/** Let go this far shut, as a share of its width, or faster than this many widths a second, it closes. */
const CLOSE_PAST = 0.4;
const CLOSE_SPEED = 1.2;
const DRAG_SLOP = 12;

/**
 * A panel that comes in from a side over a dimmed screen and follows a finger back out. `from` is that side: -1 the left, 1 the
 * right. It mounts the first time it opens and stays. With reduce motion it fades where it stands.
 */
export const useSidePanel = ({ open, width, from, spring, dim = 1, draggable, onClose, onShown }: SidePanelOptions) => {
  const still = useReducedMotion();
  const [mounted, setMounted] = useState(open);
  const progress = useSharedValue(open ? 1 : 0);
  const held = useSharedValue(0);
  const latest = useRef(open);
  latest.current = open;

  const goTo = useCallback(
    (to: number) => {
      if (still) progress.set(withTiming(to, { duration: DURATION.fast, easing: FEEL_EASE, reduceMotion: ReduceMotion.Never }));
      else settle(progress, to, spring, { clamp: to === 0 });
    },
    [progress, spring, still]
  );

  useEffect(() => {
    if (open && !mounted) setMounted(true);
    else if (open) return afterPaint(() => goTo(1));
    else if (mounted) goTo(0);
  }, [goTo, mounted, open]);

  useReached(progress, 1, open, () => onShown?.());

  const calls = useCalls({
    close: () => {
      onClose();
      // An app that keeps it open gets it back.
      setTimeout(() => latest.current && goTo(1));
    },
  });

  const drag = useMemo(() => {
    return {
      onGrab: () => {
        'worklet';
        held.set(holdAt(progress));
      },
      onMove: (moved: number) => {
        'worklet';
        progress.set(Math.min(1, Math.max(0, held.get() - (moved * from) / width)));
      },
      onRelease: (_distance: number, speed: number) => {
        'worklet';
        // In widths a ms, against 1 as open.
        const pace = -(speed * from) / width;
        const shut = 1 - progress.get() > CLOSE_PAST || pace * 1000 < -CLOSE_SPEED;
        settle(progress, shut ? 0 : 1, spring, { velocity: pace, clamp: shut, still });
        if (shut) onJS(calls.close)();
      },
    };
  }, [from, calls, held, progress, spring, still, width]);
  const gesture = useDragGesture({ axis: 'x', enabled: open && draggable, slop: DRAG_SLOP, ...drag });

  const panel = useAnimatedStyle(
    () => {
      const at = progress.get();
      return {
        // Out of sight, so its shadow doesn't show at the edge.
        opacity: at <= 0 ? 0 : still ? at : 1,
        transform: [{ translateX: still ? 0 : (1 - at) * width * from }],
      };
    },
    webDeps([progress, still, width, from])
  );
  const scrim = useAnimatedStyle(() => ({ opacity: Math.min(1, Math.max(0, progress.get())) * dim }), webDeps([progress, dim]));

  return {
    mounted,
    gesture,
    panel: panel as unknown as ViewStyle,
    scrim: scrim as unknown as ViewStyle,
  };
};
