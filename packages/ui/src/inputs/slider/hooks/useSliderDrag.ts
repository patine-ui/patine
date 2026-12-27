import { useEffect, useMemo, useReducer, useRef } from 'react';
import type { HostInstance } from 'react-native';

import { useSharedValue } from 'react-native-reanimated';

import { holdAt, onJS, settle, springTo } from '@/core/animation/feel.utils';
import { useDragGesture } from '@/core/animation/hooks/useDragGesture';
import { usePressFeel } from '@/core/animation/hooks/usePressFeel';
import { useReducedMotion } from '@/core/animation/hooks/useReducedMotion';
import { IS_WEB } from '@/core/core.constants';
import { toLayoutScale } from '@/core/utils/touch.utils';
import { clamp, clamp01 } from '@/core/utils/track.utils';
import { SLIDER_SLOP } from '@/inputs/slider/slider.constants';
import type { SliderDrag, SliderDragOptions } from '@/inputs/slider/slider.types';
import { nearestThumb } from '@/inputs/slider/slider.utils';

/**
 * The thumbs on the UI thread, each 0 to 1 of the way. One under a finger goes exactly where the finger does, between the steps
 * too; let go, or sent by a key or from code, it springs to its value. Pressing the track sends the nearest thumb there.
 */
export const useSliderDrag = ({ fractions, width, inset, rtl, disabled, theme, onGrab, onDrag, onEnd }: SliderDragOptions): SliderDrag => {
  const [start = 0, end = 1] = fractions;
  const ranged = fractions.length > 1;
  const span = Math.max(1, width - 2 * inset);
  const { snap } = theme.motion.springs;
  const still = useReducedMotion();
  const feel = usePressFeel(theme, disabled);
  const first = useSharedValue(start);
  const second = useSharedValue(end);
  const firstHeld = useSharedValue(0);
  const secondHeld = useSharedValue(0);
  /** The thumb the finger has, where it goes from, and where on the track the finger came down. */
  const picked = useSharedValue(0);
  const from = useSharedValue(0);
  const pressed = useSharedValue(0);
  const node = useRef<HostInstance>(null);
  const busy = useRef(false);
  const [released, release] = useReducer((n: number) => n + 1, 0);
  const latest = useRef({ onGrab, onDrag, onEnd });
  latest.current = { onGrab, onDrag, onEnd };

  // Runs after each release as well, so an app that refuses a value gets its thumb back.
  // biome-ignore lint/correctness/useExhaustiveDependencies: `released` only says that a finger let go
  useEffect(() => {
    if (busy.current) return;
    springTo(first, start, snap);
    springTo(second, end, snap);
  }, [start, end, released, first, second, snap]);

  const drag = useMemo(() => {
    const grabbed = (thumb: number) => {
      busy.current = true;
      latest.current.onGrab(thumb);
    };
    const dragged = (fraction: number) => latest.current.onDrag(fraction);
    const ended = () => {
      busy.current = false;
      latest.current.onEnd();
      release();
    };
    const moveTo = (fraction: number) => {
      'worklet';
      const thumb = picked.get();
      const to = clamp(fraction, thumb === 1 ? first.get() : 0, thumb === 0 && ranged ? second.get() : 1);
      (thumb === 1 ? second : first).set(to);
      onJS(dragged)(to);
    };
    return {
      onGrab: (at: number) => {
        'worklet';
        const finger = clamp01(((rtl ? width - at : at) - inset) / span);
        const thumb = nearestThumb(ranged ? [first.get(), second.get()] : [first.get()], finger);
        const place = holdAt(thumb === 1 ? second : first);
        picked.set(thumb);
        // Taken by the thumb it keeps its hold on it; taken by the track, the thumb comes to the finger.
        const onThumb = Math.abs(finger - place) * span <= inset;
        pressed.set(onThumb ? place : finger);
        from.set(onThumb ? place : finger);
        settle(thumb === 1 ? secondHeld : firstHeld, 1, snap, { still });
        onJS(grabbed)(thumb);
      },
      onMove: (distance: number) => {
        'worklet';
        moveTo(from.get() + ((rtl ? -1 : 1) * distance) / span);
      },
      // Only the value: the thumb springs over once the finger has let go.
      onTap: () => {
        'worklet';
        const place = (picked.get() === 1 ? second : first).get();
        if (pressed.get() !== place) onJS(dragged)(pressed.get());
      },
      onRelease: () => {
        'worklet';
        settle(firstHeld, 0, snap, { still });
        settle(secondHeld, 0, snap, { still });
        onJS(ended)();
      },
    };
  }, [first, firstHeld, from, inset, picked, pressed, ranged, rtl, second, secondHeld, snap, span, still, width]);

  const scaleOf = useMemo(() => (IS_WEB ? () => toLayoutScale(node.current) : undefined), []);
  const gesture = useDragGesture({
    axis: 'x',
    enabled: !disabled && width > 0,
    slop: SLIDER_SLOP,
    scaleOf,
    ...drag,
  });

  return {
    node,
    gesture,
    span,
    at: { first, second },
    held: { first: firstHeld, second: secondHeld },
    hover: feel.hover,
    hoverHandlers: { onPointerEnter: feel.handlers.onHoverIn, onPointerLeave: feel.handlers.onHoverOut },
  };
};
