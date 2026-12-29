import { useMemo } from 'react';

import { Gesture, PointerType } from 'react-native-gesture-handler';
import { useSharedValue } from 'react-native-reanimated';

import { SOFT } from '@/core/animation/animation.constants';
import type { DragGesture, DragGestureOptions } from '@/core/animation/animation.types';
import { IS_WEB, REST_MS } from '@/core/core.constants';
import { clamp } from '@/core/utils/track.utils';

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
  start = 'slop',
  onGrab,
  onLift,
  onMove,
  onTap,
  onRelease,
  scaleOf,
  isTaken,
}: DragGestureOptions): DragGesture => {
  /** Where the finger came down */
  const down = useSharedValue(0);
  const from = useSharedValue(0);
  const last = useSharedValue(0);
  const movedAt = useSharedValue(0);
  const speed = useSharedValue(0);
  const scale = useSharedValue(1);
  const moved = useSharedValue(false);
  /** Not ours: Gesture Handler takes Enter and Space for a finger on the web, which the button inside answers, and a mouse and a finger may each have a gesture. */
  const keyed = useSharedValue(false);

  return useMemo(() => {
    const across = axis === 'y';
    const goneBy = (e: { translationX: number; translationY: number }) => {
      'worklet';
      return ((across ? e.translationY : e.translationX) - from.get()) * scale.get();
    };
    const placeOf = (e: { x: number; y: number }) => {
      'worklet';
      return (across ? e.y : e.x) * scale.get();
    };
    const follow = (next: number, at: number) => {
      'worklet';
      const now = Date.now();
      const passed = now - movedAt.get();
      if (passed > 0) {
        speed.set(speed.get() + ((next - last.get()) / passed - speed.get()) * SPEED_BLEND);
        movedAt.set(now);
      }
      last.set(next);
      onMove(next, at);
    };
    const pan = Gesture.Pan()
      .enabled(enabled)
      .maxPointers(1)
      .onBegin((e) => {
        'worklet';
        const mouse = e.pointerType === PointerType.MOUSE;
        keyed.set(e.pointerType === PointerType.KEY || (start === 'mouse' ? !mouse : start === 'hold' && IS_WEB && mouse));
        if (keyed.get()) return;
        moved.set(false);
        speed.set(0);
        last.set(0);
        down.set(across ? e.absoluteY : e.absoluteX);
        scale.set(scaleOf ? scaleOf() : 1);
        onGrab(placeOf(e), e);
      })
      .onStart((e) => {
        'worklet';
        if (keyed.get()) return;
        moved.set(true);
        // Not the translation: Gesture Handler counts it from here, not from where the finger came down.
        const gone = (across ? e.absoluteY : e.absoluteX) - down.get();
        // Less the slop, so nothing jumps by it, and no more than that: a flick is well past it by its first event. What was held first goes from where it was picked up.
        const off = start === 'slop' || start === 'mouse' ? clamp(gone, -slop, slop) : gone;
        from.set((across ? e.translationY : e.translationX) - (gone - off));
        movedAt.set(Date.now());
        onLift?.();
        if (gone === off) return;
        last.set((gone - off) * scale.get());
        onMove(last.get(), placeOf(e));
      })
      .onUpdate((e) => {
        'worklet';
        if (keyed.get()) return;
        follow(goneBy(e), placeOf(e));
      })
      .onFinalize((e, success) => {
        'worklet';
        if (keyed.get()) return;
        if (!moved.get() && Math.max(Math.abs(e.translationX), Math.abs(e.translationY)) <= slop) onTap?.();
        const rested = Date.now() - movedAt.get() > REST_MS;
        // A quick finger goes on between its last move and its lift.
        if (success && moved.get() && goneBy(e) !== last.get()) follow(goneBy(e), placeOf(e));
        onRelease(last.get(), rested ? 0 : speed.get(), moved.get(), !success);
      });
    if (start === 'touch')
      return pan.manualActivation(true).onTouchesDown((_, manager) => {
        'worklet';
        manager.begin();
        manager.activate();
      });
    if (start === 'hold' || start === 'mouse') {
      if (start === 'hold') pan.activateAfterLongPress(SOFT.hold);
      else if (across) pan.activeOffsetY([-slop, slop]);
      else pan.activeOffsetX([-slop, slop]);
      if (!IS_WEB) return pan;
      // The other one's pointer: begun and failed at once, it can't take the drag from the gesture that is for it.
      return pan.onTouchesDown((e, manager) => {
        'worklet';
        if ((e.pointerType === PointerType.MOUSE) === (start === 'mouse')) return;
        manager.begin();
        manager.fail();
      });
    }
    if (across) pan.activeOffsetY([-slop, slop]).failOffsetX([-slop * 4, slop * 4]);
    else pan.activeOffsetX([-slop, slop]).failOffsetY([-slop * 2, slop * 2]);
    if (IS_WEB || !isTaken) return pan;
    return pan.onTouchesDown((e, manager) => {
      'worklet';
      const [finger] = e.allTouches;
      if (!finger || !isTaken(finger.absoluteX)) return;
      manager.begin();
      manager.fail();
    });
  }, [
    axis,
    enabled,
    slop,
    start,
    onGrab,
    onLift,
    onMove,
    onTap,
    onRelease,
    scaleOf,
    isTaken,
    down,
    from,
    last,
    movedAt,
    speed,
    scale,
    moved,
    keyed,
  ]);
};
