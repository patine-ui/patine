import { useMemo, useRef } from 'react';
import type { HostInstance } from 'react-native';

import { type SharedValue, useSharedValue } from 'react-native-reanimated';

import type { SpringShape } from '@/core/animation/animation.types';
import { holdAt, onJS, settle, springTo } from '@/core/animation/feel.utils';
import { useCalls } from '@/core/animation/hooks/useCalls';
import { useDragClick } from '@/core/animation/hooks/useDragClick';
import { useDragGesture } from '@/core/animation/hooks/useDragGesture';
import type { GlideDrag } from '@/core/animation/hooks/useGlideDrag';
import { useReducedMotion } from '@/core/animation/hooks/useReducedMotion';
import { useFeedback } from '@/core/feedback/FeedbackScope';
import { DRAG_SLOP, FLICK_MS } from '@/inputs/switch/switch.constants';
import { landsOn } from '@/inputs/switch/switch.utils';

interface ThumbDragOptions {
  /** Where the thumb is: 0 off, 1 on */
  progress: SharedValue<number>;
  checked: boolean;
  enabled: boolean;
  /** How far the thumb travels, in points: less than 0 where on is to the left */
  travel: number;
  spring: SpringShape;
  onCheckedChange: (checked: boolean) => void;
}

/** Slides the thumb with a finger: it goes exactly where the finger does, ticks half way, and lands on the side it was heading for. */
export const useThumbDrag = ({ progress, checked, enabled, travel, spring, onCheckedChange }: ThumbDragOptions): GlideDrag => {
  const { giveFeedback, giveTick } = useFeedback();
  const node = useRef<HostInstance>(null);
  const still = useReducedMotion();
  const from = useSharedValue(0);
  const side = useSharedValue(0);
  const click = useDragClick(node, enabled);
  const latest = useRef(checked);
  latest.current = checked;
  const calls = useCalls({
    hold: () => click.hold(),
    crossed: (now: number) => giveTick(now),
    landed: (on: boolean) => {
      click.release();
      if (on === checked) return;
      giveFeedback(on ? 'on' : 'off');
      onCheckedChange(on);
      // An app that refuses the change gets its thumb back.
      requestAnimationFrame(() => springTo(progress, latest.current ? 1 : 0, spring));
    },
  });

  const drag = useMemo(() => {
    return {
      onGrab: () => {
        'worklet';
        side.set(Math.round(progress.get()));
      },
      onLift: () => {
        'worklet';
        from.set(holdAt(progress));
        onJS(calls.hold)();
      },
      onMove: (distance: number) => {
        'worklet';
        progress.set(Math.min(1, Math.max(0, from.get() + distance / travel)));
        const now = Math.round(progress.get());
        if (now === side.get()) return;
        side.set(now);
        onJS(calls.crossed)(now);
      },
      onRelease: (_: number, speed: number, moved: boolean) => {
        'worklet';
        if (!moved) return;
        const on = landsOn(progress.get(), speed / travel, FLICK_MS);
        settle(progress, on ? 1 : 0, spring, { velocity: speed / travel, still });
        onJS(calls.landed)(on);
      },
    };
  }, [progress, side, from, travel, spring, still, calls]);

  return {
    node,
    gesture: useDragGesture({ axis: 'x', enabled, slop: DRAG_SLOP, ...drag }),
  };
};
