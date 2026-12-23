import { type RefObject, useEffect, useMemo, useRef } from 'react';
import type { HostInstance } from 'react-native';

import { type SharedValue, useSharedValue } from 'react-native-reanimated';

import type { DragGesture, Slot, SpringShape } from '@/core/animation/animation.types';
import { holdAt, onJS, settle } from '@/core/animation/feel.utils';
import { nearestSlot, spanAt } from '@/core/animation/glide.utils';
import { IS_WEB } from '@/core/core.constants';
import { toLayoutScale } from '@/core/utils/touch.utils';
import { useDragGesture } from './useDragGesture';
import type { useGlide } from './useGlide';
import { useReducedMotion } from './useReducedMotion';

/** How far a finger moves before the marker comes with it: under this it's a press on the item. */
const SLOP = 6;

/** How long a flick runs on, in ms, when choosing where it lands. */
const FLICK_MS = 120;

export interface GlideDrag {
  /** The row the gesture goes around */
  node: RefObject<HostInstance | null>;
  gesture: DragGesture;
}

interface Click {
  preventDefault: () => void;
  stopPropagation: () => void;
}

/** The row's element on the web, which React Native's types don't know. */
interface ClickRow {
  addEventListener?: (type: 'click', listener: (event: Click) => void, capture: boolean) => void;
  removeEventListener: (type: 'click', listener: (event: Click) => void, capture: boolean) => void;
}

interface GlideDragOptions {
  glide: ReturnType<typeof useGlide>;
  /** The items in order, start to end */
  slots: SharedValue<readonly Slot[]>;
  enabled: boolean;
  spring: SpringShape;
  onGrab: () => void;
  /** The marker came over another item */
  onPass: (index: number) => void;
  /** Let go: where it was heading, and its speed in points a millisecond */
  onLetGo: (centre: number, speed: number) => void;
}

/** Slides a `useGlide` marker by hand along its row. It's picked up by itself only, so a press on another item stays a press. */
export const useGlideDrag = ({ glide, slots, enabled, spring, onGrab, onPass, onLetGo }: GlideDragOptions): GlideDrag => {
  const { start, end, held } = glide;
  const still = useReducedMotion();
  const node = useRef<HostInstance>(null);
  const picked = useSharedValue(false);
  const from = useSharedValue(0);
  const over = useSharedValue(-1);
  const latest = useRef({ onGrab, onPass, onLetGo });
  latest.current = { onGrab, onPass, onLetGo };

  /** Until the click that ends a drag has been and gone. */
  const dragged = useRef(false);

  useEffect(() => {
    const row = node.current as unknown as ClickRow | null;
    if (!enabled || !row?.addEventListener) return;
    // The browser clicks the item the drag began on, which would choose it again.
    const onClick = (event: Click) => {
      if (!dragged.current) return;
      event.preventDefault();
      event.stopPropagation();
    };
    row.addEventListener('click', onClick, true);
    return () => row.removeEventListener('click', onClick, true);
  }, [enabled]);

  const drag = useMemo(() => {
    const grabbed = () => {
      dragged.current = true;
      latest.current.onGrab();
    };
    const passed = (index: number) => latest.current.onPass(index);
    const letGo = (centre: number, speed: number) => {
      setTimeout(() => {
        dragged.current = false;
      }, 0);
      latest.current.onLetGo(centre, speed);
    };
    return {
      onGrab: (at: number) => {
        'worklet';
        picked.set(at >= start.get() && at <= end.get());
      },
      onLift: () => {
        'worklet';
        if (!picked.get()) return;
        from.set((holdAt(start) + holdAt(end)) / 2);
        over.set(nearestSlot(slots.get(), from.get()));
        settle(held, 1, spring, { still });
        onJS(grabbed)();
      },
      onMove: (distance: number) => {
        'worklet';
        if (!picked.get()) return;
        const { start: at, length } = spanAt(slots.get(), from.get() + distance);
        start.set(at);
        end.set(at + length);
        const now = nearestSlot(slots.get(), at + length / 2);
        if (now === over.get()) return;
        over.set(now);
        onJS(passed)(now);
      },
      onRelease: (_: number, speed: number, moved: boolean) => {
        'worklet';
        if (!picked.get()) return;
        picked.set(false);
        if (moved) onJS(letGo)((start.get() + end.get()) / 2 + speed * FLICK_MS, speed);
      },
    };
  }, [start, end, held, slots, picked, from, over, spring, still]);

  const scaleOf = useMemo(() => (IS_WEB ? () => toLayoutScale(node.current) : undefined), []);
  return {
    node,
    gesture: useDragGesture({ axis: 'x', enabled, slop: SLOP, scaleOf, ...drag }),
  };
};
