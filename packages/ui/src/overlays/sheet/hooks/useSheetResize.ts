import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import type { HostInstance, LayoutChangeEvent } from 'react-native';

import { useSharedValue } from 'react-native-reanimated';

import { holdAt, onJS, settle, springTo } from '@/core/animation/feel.utils';
import { useCalls } from '@/core/animation/hooks/useCalls';
import { useDragGesture } from '@/core/animation/hooks/useDragGesture';
import { useReducedMotion } from '@/core/animation/hooks/useReducedMotion';
import { useSheetMotion } from '@/core/animation/hooks/useSheetMotion';
import { IS_WEB } from '@/core/core.constants';
import { useFeedback } from '@/core/feedback/FeedbackScope';
import { toLayoutScale } from '@/core/utils/touch.utils';
import { DRAG_START_DISTANCE, SHEET_SNAP } from '@/overlays/sheet/sheet.constants';
import type { SheetResize, SheetResizeOptions, SheetSnap } from '@/overlays/sheet/sheet.types';
import { getDragFrame, getDragStops, getReleaseTarget, getWheelTarget, toDragShift } from '@/overlays/sheet/sheet.utils';
import { useSheetWheel } from './useSheetWheel';

/**
 * Drag the handle up to expand the sheet and down to collapse or close it; on the web the wheel does the same over the sheet. `y`
 * is how far the finger has it from its place, on the UI thread. A finger catches it on its way anywhere, opening included. The
 * sheet only changes height once a drag settles, and its top stays put while it does.
 */
export const useSheetResize = ({
  active,
  progress,
  spring,
  distance: slide,
  draggable,
  expandable,
  swipeToClose,
  expandedHeight,
  onClose,
}: SheetResizeOptions): SheetResize => {
  const { giveFeedback } = useFeedback();
  const [base, setBase] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [asked, askAgain] = useReducer((n: number) => n + 1, 0);
  const y = useSharedValue(0);
  /** The sheet's height under the finger when it was picked up. */
  const start = useSharedValue(0);
  /** The furthest down the finger has been in this drag. */
  const lowest = useSharedValue(0);
  const sheetRef = useRef<HostInstance>(null);
  const closing = useRef(false);
  const still = useReducedMotion();
  const distance = slide ?? (base || expandedHeight);
  const max = expandable ? Math.max(base, expandedHeight) : base;
  const latest = useRef({ onClose, expanded, active, distance });
  latest.current = { onClose, expanded, active, distance };

  useEffect(() => {
    if (!active) return;
    closing.current = false;
    setExpanded(false);
    // Opened again on its way out: what the finger had pulled goes into the way back, so it doesn't jump.
    const at = progress.get();
    if (at > 0) progress.set(at - y.get() / latest.current.distance);
    y.set(0);
  }, [active, progress, y]);

  const landed = useCallback(() => setExpanded(false), []);
  /** The state behind a move that's under way. */
  const commit = useCallback(
    (target: SheetSnap) => {
      // Grown first, so expanding reveals content; `landed` shrinks it after, so collapsing never leaves a gap.
      if (target !== SHEET_SNAP.close && (target === SHEET_SNAP.expanded) !== latest.current.expanded) giveFeedback('detent');
      if (target === SHEET_SNAP.expanded) setExpanded(true);
      if (target !== SHEET_SNAP.close || closing.current) return;
      closing.current = true;
      latest.current.onClose();
      askAgain();
    },
    [giveFeedback]
  );

  const calls = useCalls({ landed, commit });

  // Thrown down, but whoever opened it kept it open: it comes back.
  // biome-ignore lint/correctness/useExhaustiveDependencies: `asked` only says that a close was asked for
  useEffect(() => {
    if (!closing.current || !latest.current.active) return;
    closing.current = false;
    springTo(progress, 1, spring);
    springTo(y, 0, spring, { onEnd: calls.landed });
  }, [asked]);

  const { drag, moveTo } = useMemo(() => {
    const stops = getDragStops(base, max);
    /** Clamped: past its stop, the sheet would leave a gap under it. */
    const goTo = (target: SheetSnap, velocity?: number) => {
      'worklet';
      if (target === SHEET_SNAP.close) {
        // It leaves the way it came, at the finger's speed, and carries what's left of the drag along.
        settle(progress, 0, spring, { velocity: velocity === undefined ? undefined : -velocity / distance, clamp: true, still });
      } else {
        settle(y, stops[target], spring, { velocity, clamp: true, still, onEnd: target === SHEET_SNAP.base ? calls.landed : undefined });
      }
      onJS(calls.commit)(target);
    };
    const shiftAt = (from: number, moved: number) => {
      'worklet';
      return toDragShift(getDragFrame(from, moved, base, max, swipeToClose), base);
    };
    return {
      moveTo: goTo,
      drag: {
        onGrab: () => {
          'worklet';
          const opening = 1 - holdAt(progress);
          const at = holdAt(y) + opening * distance;
          y.set(at);
          progress.set(1);
          start.set(base - at);
          lowest.set(0);
        },
        onMove: (moved: number) => {
          'worklet';
          lowest.set(Math.max(lowest.get(), moved));
          y.set(shiftAt(start.get(), moved));
        },
        onRelease: (moved: number, speed: number) => {
          'worklet';
          const from = start.get();
          const frame = getDragFrame(from, moved, base, max, swipeToClose);
          // How far the sheet itself would go in the next ms: nothing when it's held at a limit.
          const target = getReleaseTarget(frame, speed, base, max, swipeToClose, lowest.get() - moved);
          goTo(target, shiftAt(from, moved + speed) - shiftAt(from, moved));
        },
      },
    };
  }, [base, calls, distance, lowest, max, progress, spring, start, still, swipeToClose, y]);

  const scaleOf = useMemo(() => (IS_WEB ? () => toLayoutScale(sheetRef.current) : undefined), []);
  const gesture = useDragGesture({
    axis: 'y',
    enabled: active && draggable && base > 0,
    slop: DRAG_START_DISTANCE,
    scaleOf,
    ...drag,
  });

  useSheetWheel(sheetRef, active, (deltaY) => {
    const target = getWheelTarget(deltaY, expanded, expandable, swipeToClose);
    if (target) moveTo(target);
  });

  const onLayout = useCallback((e: LayoutChangeEvent) => {
    if (!latest.current.expanded) setBase(e.nativeEvent.layout.height);
  }, []);

  const motion = useSheetMotion({
    progress,
    distance,
    y,
    dim: { top: 0, low: 0, bottom: distance, strength: 1 },
  });

  return {
    sheetRef,
    gesture,
    onLayout,
    expanded,
    frameStyle: [{ marginBottom: base - (expanded ? expandedHeight : base) }, motion.frame],
    dimStyle: motion.backdrop,
  };
};
