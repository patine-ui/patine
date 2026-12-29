import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { HostInstance, LayoutChangeEvent, NativeScrollEvent, NativeSyntheticEvent } from 'react-native';

import { useSharedValue } from 'react-native-reanimated';

import { adjustableProps } from '@/core/a11y/adjustable.utils';
import { holdAt, onJS, settle, springTo } from '@/core/animation/feel.utils';
import { useCalls } from '@/core/animation/hooks/useCalls';
import { useDragGesture } from '@/core/animation/hooks/useDragGesture';
import { useReducedMotion } from '@/core/animation/hooks/useReducedMotion';
import { useSheetMotion } from '@/core/animation/hooks/useSheetMotion';
import { IS_WEB } from '@/core/core.constants';
import { useFeedback } from '@/core/feedback/FeedbackScope';
import { useControllableState } from '@/core/hooks/useControllableState';
import { createPanResponder } from '@/core/utils/pan.utils';
import { scaleGesture, toLayoutScale } from '@/core/utils/touch.utils';
import { ANSWERED_MS, DRAG_START_DISTANCE, LOWEST_DIM, SNAP_CONTENT } from '@/overlays/sheet/sheet.constants';
import type { SheetSnapOptions, SheetSnapState, SnapPoint } from '@/overlays/sheet/sheet.types';
import { isVerticalDrag } from '@/overlays/sheet/sheet.utils';
import { dragsSheet, fromPosition, getSnapTarget, resolveSnapPoints, stepSnap, toPosition } from '@/overlays/sheet/snap.utils';
import { useSheetTouch } from './useSheetTouch';
import { useSheetWheel } from './useSheetWheel';

const NO_POINTS: readonly SnapPoint[] = [];

const holdTouch = () => true;

/**
 * A sheet that rests at stops. It's always as tall as its tallest one and `y` pushes it down off the window by the rest, so a
 * drag only moves it; at rest its content is cut to what shows, so a list can be scrolled to its end at any stop. The
 * backdrop and the footer are drawn from `y` too, so they follow the finger. Null without `snapPoints`.
 */
export const useSheetSnap = ({
  snapPoints = NO_POINTS,
  activeSnapPoint,
  defaultActiveSnapPoint = snapPoints[0],
  onActiveSnapPointChange,
  mounted,
  visible,
  progress,
  spring,
  area,
  topInset,
  keyboard,
  maxContent,
  canClose,
  onClose,
  label,
}: SheetSnapOptions): SheetSnapState | null => {
  const { giveFeedback } = useFeedback();
  const enabled = snapPoints.length > 0;
  const [active, setActive, resetActive] = useControllableState<SnapPoint | undefined>(
    activeSnapPoint,
    defaultActiveSnapPoint,
    onActiveSnapPointChange as (point: SnapPoint | undefined) => void
  );
  const [content, setContent] = useState<number>();
  const [moving, setMoving] = useState(false);
  const [, rerender] = useState(0);

  const fitsContent = snapPoints.includes(SNAP_CONTENT);
  const full = Math.max(0, area - topInset);
  const room = Math.max(0, full - keyboard);
  const cap = Math.min(full, maxContent);
  const index = Math.max(0, active === undefined ? 0 : snapPoints.indexOf(active));
  const heights = resolveSnapPoints(snapPoints, { area, room, content: Math.min(cap, content ?? cap) });
  const height = heights[index] ?? 0;
  const highest = Math.max(1, ...heights);
  const lowest = Math.max(1, Math.min(highest, ...heights));
  // The content's own height isn't in it, so content that grows has room to be measured in. Nor is the keyboard: it caps the
  // stops, and the sheet runs on under it. A new height here means new animated styles, which React Native loses track of in
  // the layout animation the keyboard comes with.
  const box = Math.max(1, fitsContent ? cap : 0, ...resolveSnapPoints(snapPoints, { area, room: full, content: 0 }));
  const atContent = snapPoints[index] === SNAP_CONTENT;
  const showsAll = atContent && height >= (content ?? 0);
  const measured = !fitsContent || content !== undefined;
  const cut = moving || !measured || showsAll ? 0 : Math.max(0, box - height);
  const limits = { lowest, highest, canClose };
  const atTop = height >= highest;

  const y = useSharedValue(box);
  const low = box - lowest;
  const sheetRef = useRef<HostInstance>(null);
  /** The height it rests at or is on its way to; null before it's placed. */
  const goal = useRef<number | null>(null);
  const placed = useRef({ box, height });
  /** Where the finger has the sheet, before any resistance, at the start of a drag. */
  const caught = useSharedValue(0);
  const still = useReducedMotion();
  /** The pointer has been answered: the click or tap that follows it isn't a press on the handle. */
  const answered = useRef(false);
  const scroll = useRef({ count: 0, y: 0, from: 0 }).current;

  const calls = useCalls({
    rest: () => setMoving(false),
    commit: (target: number | null) => commit(target),
    lifted: () => {
      answered.current = true;
      setMoving(true);
    },
    stopped: () => {
      answered.current = true;
    },
    // The click comes right after the finger; a press from the keyboard later on is a press.
    left: () =>
      setTimeout(() => {
        answered.current = false;
      }, ANSWERED_MS),
  });

  const glideTo = (to: number) => {
    goal.current = to;
    setMoving(true);
    // Clamped, so it arrives without a bounce.
    springTo(y, box - to, spring, { clamp: true, onEnd: calls.rest });
  };

  /** The state behind a move that's under way to the stop at `target`, or off the window. */
  const commit = (target: number | null) => {
    goal.current = target === null ? 0 : (heights[target] ?? 0);
    const point = target === null ? undefined : snapPoints[target];
    if (point === undefined) onClose();
    else if (target !== index) {
      giveFeedback('detent');
      setActive(point);
    }
    // Rendered even when nothing changed, so a sheet whose parent kept its stop, or kept it open, goes back.
    rerender((n) => n + 1);
  };

  const snapTo = (target: number | null) => {
    glideTo(target === null ? 0 : (heights[target] ?? 0));
    commit(target);
  };

  // No dependencies: every render compares where the sheet is with where it should be.
  useLayoutEffect(() => {
    if (!enabled || !mounted) {
      // Closed: the next opening starts over. Its closing spring may have been cut short, so nothing else ends the move.
      if (goal.current !== null) {
        resetActive(defaultActiveSnapPoint);
        setMoving(false);
      }
      goal.current = null;
      scroll.y = 0;
      return;
    }
    const last = placed.current;
    placed.current = { box, height };
    if (goal.current === null) {
      y.set(box - height);
      if (measured || !atContent) goal.current = height;
      return;
    }
    if (!visible) return;
    // The window changed: the same height shows, measured from the new top.
    if (last.box !== box) y.set(box - last.height);
    if (last.box !== box || goal.current !== height) glideTo(height);
  });

  const step = (direction: 1 | -1) => {
    const next = stepSnap(heights, index, direction);
    if (next !== index) snapTo(next);
  };

  const press = () => (atTop ? snapTo(heights.indexOf(Math.min(...heights))) : step(1));

  // The handle's gesture runs these on the UI thread; the content's responder, further down, on the JS one.
  const heightsKey = heights.join();
  // biome-ignore lint/correctness/useExhaustiveDependencies: `heights` is a new array each render; `heightsKey` says when it differs
  const drag = useMemo(() => {
    return {
      onGrab: () => {
        'worklet';
        const at = holdAt(y);
        caught.set(fromPosition(box - at, limits));
        if (Math.abs(box - at - height) >= 1) onJS(calls.stopped)();
      },
      onLift: () => {
        'worklet';
        onJS(calls.lifted)();
      },
      onMove: (dy: number) => {
        'worklet';
        y.set(box - toPosition(caught.get() - dy, limits));
      },
      onRelease: (dy: number, vy: number) => {
        'worklet';
        onJS(calls.left)();
        const raw = caught.get() - dy;
        const shown = toPosition(raw, limits);
        if (Math.abs(shown - height) < 1 && !vy) {
          onJS(calls.rest)();
          return;
        }
        const target = getSnapTarget(shown, vy, heights, canClose, index);
        // How far the sheet itself would go in the next ms, which is less than the finger past an end.
        const velocity = shown - toPosition(raw - vy, limits);
        settle(y, box - (target === null ? 0 : (heights[target] ?? 0)), spring, { velocity, clamp: true, still, onEnd: calls.rest });
        onJS(calls.commit)(target);
      },
    };
  }, [box, canClose, caught, height, heightsKey, highest, index, lowest, calls, spring, still, y]);

  const claimed = useSheetTouch(sheetRef, enabled && visible && mounted, (dy, contentAtStart) => dragsSheet(dy, atTop, contentAtStart));
  useSheetWheel(sheetRef, enabled && visible && mounted, (deltaY) => {
    if (deltaY > 0 && height <= lowest) {
      if (canClose) snapTo(null);
    } else step(deltaY < 0 ? 1 : -1);
  });

  const claimsContent = (dy: number) => (IS_WEB ? claimed.current : scroll.count > 0 && dragsSheet(dy, atTop, scroll.from <= 0));
  const now = useRef({ drag, claimsContent });
  now.current = { drag, claimsContent };

  const contentHandlers = useMemo(() => {
    let scale = 1;
    const release = (g: Parameters<typeof scaleGesture>[0]) => {
      const { dy, vy } = scaleGesture(g, scale);
      now.current.drag.onRelease(dy, vy);
    };
    return createPanResponder(
      {
        // A list that scrolls keeps its drag to the end, even back at its start: React Native's ScrollView won't give it up.
        onStartShouldSetPanResponderCapture: () => {
          scroll.from = scroll.y;
          return false;
        },
        onMoveShouldSetPanResponderCapture: (_, g) => isVerticalDrag(g.dx, g.dy) && now.current.claimsContent(g.dy),
        onPanResponderGrant: (e) => {
          scale = toLayoutScale(e.currentTarget);
          now.current.drag.onGrab();
          now.current.drag.onLift();
        },
        onPanResponderMove: (_, g) => now.current.drag.onMove(scaleGesture(g, scale).dy),
        onPanResponderRelease: (_, g) => release(g),
        onPanResponderTerminate: () => now.current.drag.onRelease(0, 0),
        onPanResponderTerminationRequest: () => false,
      },
      DRAG_START_DISTANCE
    ).panHandlers;
  }, [scroll]);

  const scaleOf = useMemo(() => (IS_WEB ? () => toLayoutScale(sheetRef.current) : undefined), []);
  const grip = {
    axis: 'y' as const,
    enabled: enabled && visible && mounted,
    slop: DRAG_START_DISTANCE,
    scaleOf,
    ...drag,
  };
  const handleGesture = useDragGesture(grip);
  const headerGesture = useDragGesture(grip);

  // The backdrop goes by the stops as they are without the keyboard, so it doesn't change under it.
  const tallest = resolveSnapPoints(snapPoints, { area, room: full, content: content ?? cap });
  const dimTop = box - Math.max(1, ...tallest);
  const dimLow = box - Math.max(1, Math.min(...tallest));
  const motion = useSheetMotion({
    progress,
    distance: height,
    y,
    dim: { top: dimTop, low: dimLow, bottom: box, strength: LOWEST_DIM },
    hold: low,
  });

  const scrollEnabled = atTop || scroll.y > 0;
  const register = useCallback(() => {
    scroll.count += 1;
    return () => {
      scroll.count -= 1;
    };
  }, [scroll]);
  const scrollContext = useMemo(
    () =>
      IS_WEB
        ? null
        : {
            register,
            scrollEnabled,
            onScroll: (e: NativeSyntheticEvent<NativeScrollEvent>) => {
              scroll.y = e.nativeEvent.contentOffset.y;
            },
          },
    [register, scroll, scrollEnabled]
  );

  if (!enabled) return null;
  const percent = Math.round((height / Math.max(1, area)) * 100);
  const adjustable = adjustableProps({
    label,
    valueText: `${percent}%`,
    onStep: step,
    onMin: () => snapTo(heights.indexOf(Math.min(...heights))),
    onMax: () => snapTo(heights.indexOf(Math.max(...heights))),
  });
  return {
    sheetRef,
    box,
    cut,
    fitsContent,
    frameStyle: motion.frame,
    dimStyle: motion.backdrop,
    footerStyle: motion.footer,
    handleGesture,
    headerGesture,
    contentHandlers,
    scrollContext,
    holdsTouch: IS_WEB ? undefined : holdTouch,
    onSpaceLayout: (e: LayoutChangeEvent) => {
      const space = e.nativeEvent.layout.height;
      const next = box - cut - space;
      // No space left over while cut: the content is taller than what shows, by an amount nobody knows yet.
      if ((space > 0 || cut === 0) && Math.abs(next - (content ?? -1)) > 0.5) setContent(next);
    },
    handle: {
      ...adjustable,
      role: 'slider',
      'aria-valuemin': 0,
      'aria-valuemax': 100,
      'aria-valuenow': percent,
      onPress: () => {
        if (!answered.current) press();
      },
    },
  };
};
