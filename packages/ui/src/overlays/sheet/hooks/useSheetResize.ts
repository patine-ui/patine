import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { GestureResponderHandlers, HostInstance, LayoutChangeEvent, NativeScrollEvent, NativeSyntheticEvent } from 'react-native';
import { PanResponder } from 'react-native';

import { animatedAdd, animatedEvent, animatedSubtract } from '@/core/animation/animated';
import { USE_NATIVE_DRIVER } from '@/core/animation/animation.constants';
import { spring } from '@/core/animation/animation.utils';
import { useAnimatedValue } from '@/core/animation/hooks/useAnimatedValue';
import { IS_WEB } from '@/core/core.constants';
import { toLayoutScale } from '@/core/utils/touch.utils';
import { SHEET_SNAP, SNAP_HOLD_MS } from '@/overlays/sheet/sheet.constants';
import type { SheetDragFrame, SheetResize, SheetResizeOptions, SheetSnap } from '@/overlays/sheet/sheet.types';
import {
  getDragFrame,
  getDragStops,
  getReleaseTarget,
  getSettledSnap,
  getSnapOffsets,
  getWheelTarget,
  isVerticalDrag,
} from '@/overlays/sheet/sheet.utils';
import { useSheetWheel } from './useSheetWheel';

/**
 * Drag the header up to expand the sheet and down to collapse or close it; on the web the wheel does the same over the sheet.
 * `offset` is where the sheet sits: on native a scroll view's offset, so the drag runs on the UI thread with JS busy.
 * The sheet only changes height once a drag settles, and its top stays put while it does.
 */
export const useSheetResize = (options: SheetResizeOptions): SheetResize => {
  const { active, slide, draggable, expandable, swipeToClose, expandedHeight } = options;
  const [base, setBase] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const stops = getDragStops(base, expandedHeight, expandable, swipeToClose);
  const offset = useAnimatedValue(stops.base);
  const closing = useRef(false);
  const sheetRef = useRef<HostInstance>(null);
  const latest = useRef({ ...options, base, expanded, stops });
  latest.current = { ...options, base, expanded, stops };

  useEffect(() => {
    if (!active) return;
    closing.current = false;
    setExpanded(false);
    offset.setValue(latest.current.stops.base);
  }, [active, offset]);

  const close = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    latest.current.onClose();
  }, []);

  const snapTo = useCallback(
    (target: SheetSnap, velocity?: number) => {
      if (target === SHEET_SNAP.close) {
        close();
        return;
      }
      // Grown first, so expanding reveals content; shrunk after, so collapsing never leaves a gap.
      if (target === SHEET_SNAP.expanded) setExpanded(true);
      // Clamped: past its stop, the sheet would leave a gap under it.
      spring(offset, latest.current.stops[target], { velocity, clamp: true }).start(({ finished }) => {
        if (finished && target === SHEET_SNAP.base) setExpanded(false);
      });
    },
    [close, offset]
  );

  const panHandlers = useMemo((): GestureResponderHandlers | undefined => {
    if (!IS_WEB) return undefined;
    let start = 0;
    let movedAt = 0;
    let scale = 1;
    let frame = { height: 0, offset: 0 };
    const maxHeight = () => (latest.current.expandable ? latest.current.expandedHeight : latest.current.base);
    const frameAt = (dy: number) => getDragFrame(start, dy * scale, latest.current.base, maxHeight(), latest.current.swipeToClose);
    const toOffset = (f: SheetDragFrame) => latest.current.stops.base + f.height - latest.current.base - f.offset;
    return PanResponder.create({
      // Claimed on touch down: once an ancestor holds the touch, React Native never offers the moves to the header.
      // Buttons in the header sit deeper, so they still win their own taps.
      onStartShouldSetPanResponder: () => latest.current.draggable,
      onMoveShouldSetPanResponder: (_, g) => latest.current.draggable && isVerticalDrag(g.dx, g.dy),
      onPanResponderGrant: (e) => {
        scale = toLayoutScale(e.currentTarget);
        // From where the sheet is, which mid-snap is between its stops. The web's driver answers at once.
        offset.stopAnimation((at) => {
          start = latest.current.base + at - latest.current.stops.base;
        });
        frame = frameAt(0);
      },
      onPanResponderMove: (_, g) => {
        movedAt = Date.now();
        frame = frameAt(g.dy);
        offset.setValue(toOffset(frame));
      },
      onPanResponderRelease: (_, g) => {
        // PanResponder keeps the last move's speed however long the finger then holds still.
        const vy = Date.now() - movedAt > SNAP_HOLD_MS ? 0 : g.vy;
        snapTo(
          getReleaseTarget(frame, vy * scale, latest.current.base, maxHeight(), latest.current.swipeToClose),
          // How far the sheet itself would go in the next ms: nothing when it's held at a limit.
          toOffset(frameAt(g.dy + vy)) - toOffset(frameAt(g.dy))
        );
      },
      onPanResponderTerminate: () => snapTo(latest.current.expanded ? SHEET_SNAP.expanded : SHEET_SNAP.base),
    }).panHandlers;
  }, [offset, snapTo]);

  useSheetWheel(sheetRef, active, (deltaY) => {
    const target = getWheelTarget(deltaY, expanded, expandable, swipeToClose);
    if (target) snapTo(target);
  });

  const onLayout = useCallback((e: LayoutChangeEvent) => {
    if (!latest.current.expanded) setBase(e.nativeEvent.layout.height);
  }, []);

  // Called on both drag end and momentum end: a release right on a stop has no momentum, and anywhere else is still moving.
  const onDragEnd = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const snap = getSettledSnap(e.nativeEvent.contentOffset.y, latest.current.stops);
      if (snap === SHEET_SNAP.close) close();
      else if (snap) setExpanded(snap === SHEET_SNAP.expanded);
    },
    [close]
  );

  const rest = stops.base;
  const animated = useMemo(
    () => ({
      translateY: animatedAdd(slide, animatedSubtract(rest, offset)),
      counter: animatedSubtract(offset, rest),
      onScroll: animatedEvent([{ nativeEvent: { contentOffset: { y: offset } } }], { useNativeDriver: USE_NATIVE_DRIVER }),
    }),
    [offset, rest, slide]
  );

  const height = expanded ? expandedHeight : base;
  return {
    sheetRef,
    panHandlers,
    onLayout,
    expanded,
    frameStyle: {
      marginBottom: base - height,
      transform: [{ translateY: animated.translateY }],
    },
    dragArea:
      IS_WEB || !draggable || !base
        ? null
        : {
            contentHeight: height + stops.expanded,
            initialOffset: rest,
            snapToOffsets: getSnapOffsets(stops),
            onScroll: animated.onScroll,
            onDragEnd,
            style: { transform: [{ translateY: animated.counter }] },
          },
  };
};
