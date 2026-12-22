import { useMemo } from 'react';

import { Gesture, PointerType } from 'react-native-gesture-handler';
import { useSharedValue } from 'react-native-reanimated';

import type { DragGesture, DragGestureOptions } from '@/core/animation/animation.types';
import { REST_MS } from '@/core/core.constants';

/** How much of each move's speed counts, so one jumpy event doesn't throw what's held. */
const SPEED_BLEND = 0.5;

/**
 * A drag along one axis on the UI thread, for a `DragArea`. The speed is measured here: browsers keep reporting the last move's
 * after a finger has come to rest. Keep the callbacks stable (`useMemo`), or the gesture is built again.
 */
export const useDragGesture = ({
  axis,
  enabled,
  slop,
  onGrab,
  onLift,
  onMove,
  onTap,
  onRelease,
  scaleOf,
}: DragGestureOptions): DragGesture => {
  const from = useSharedValue(0);
  const last = useSharedValue(0);
  const movedAt = useSharedValue(0);
  const speed = useSharedValue(0);
  const scale = useSharedValue(1);
  const moved = useSharedValue(false);
  /** Gesture Handler takes Enter and Space for a finger on the web; the button inside answers those. */
  const keyed = useSharedValue(false);

  return useMemo(() => {
    const across = axis === 'y';
    const pan = Gesture.Pan()
      .enabled(enabled)
      .maxPointers(1)
      .onBegin((e) => {
        'worklet';
        keyed.set(e.pointerType === PointerType.KEY);
        if (keyed.get()) return;
        moved.set(false);
        speed.set(0);
        last.set(0);
        scale.set(scaleOf ? scaleOf() : 1);
        onGrab((across ? e.y : e.x) * scale.get());
      })
      .onStart((e) => {
        'worklet';
        moved.set(true);
        // From where it was picked up, so nothing jumps by the slop.
        from.set(across ? e.translationY : e.translationX);
        movedAt.set(Date.now());
        onLift?.();
      })
      .onUpdate((e) => {
        'worklet';
        const next = ((across ? e.translationY : e.translationX) - from.get()) * scale.get();
        const now = Date.now();
        const passed = now - movedAt.get();
        if (passed > 0) {
          speed.set(speed.get() + ((next - last.get()) / passed - speed.get()) * SPEED_BLEND);
          movedAt.set(now);
        }
        last.set(next);
        onMove(next);
      })
      .onFinalize((e) => {
        'worklet';
        if (keyed.get()) return;
        if (!moved.get() && Math.max(Math.abs(e.translationX), Math.abs(e.translationY)) <= slop) onTap?.();
        const rested = Date.now() - movedAt.get() > REST_MS;
        onRelease(last.get(), rested ? 0 : speed.get(), moved.get());
      });
    return across
      ? pan.activeOffsetY([-slop, slop]).failOffsetX([-slop * 4, slop * 4])
      : pan.activeOffsetX([-slop, slop]).failOffsetY([-slop * 2, slop * 2]);
  }, [axis, enabled, slop, onGrab, onLift, onMove, onTap, onRelease, scaleOf, from, last, movedAt, speed, scale, moved, keyed]);
};
