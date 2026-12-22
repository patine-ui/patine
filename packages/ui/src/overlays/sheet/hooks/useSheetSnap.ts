import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type {
  GestureResponderEvent,
  HostInstance,
  KeyDownEvent,
  LayoutChangeEvent,
  NativeScrollEvent,
  NativeSyntheticEvent,
} from 'react-native';
import { PanResponder } from 'react-native';

import { adjustableProps } from '@/core/a11y/adjustable.utils';
import { animatedAdd, animatedSubtract } from '@/core/animation/animated';
import { spring } from '@/core/animation/animation.utils';
import { useAnimatedValue } from '@/core/animation/hooks/useAnimatedValue';
import { IS_WEB } from '@/core/core.constants';
import { useControllableState } from '@/core/hooks/useControllableState';
import { scaleGesture, toLayoutScale } from '@/core/utils/touch.utils';
import { LOWEST_DIM, SNAP_CONTENT, SNAP_HOLD_MS } from '@/overlays/sheet/sheet.constants';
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
  slide,
  area,
  topInset,
  keyboard,
  maxContent,
  canClose,
  onClose,
  label,
}: SheetSnapOptions): SheetSnapState | null => {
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

  const y = useAnimatedValue(box);
  const low = box - lowest;
  /** How far down the footer is held at the window's edge: a value, as the keyboard changes it. */
  const hold = useAnimatedValue(low);
  const sheetRef = useRef<HostInstance>(null);
  /** The height it rests at or is on its way to; null before it's placed. */
  const goal = useRef<number | null>(null);
  const placed = useRef({ box, height });
  /** Where the finger has the sheet, before any resistance, at the start of a drag; null until the native driver says. */
  const caught = useRef<number | null>(null);
  const scroll = useRef({ count: 0, y: 0, from: 0 }).current;

  const glideTo = (to: number, velocity = 0) => {
    goal.current = to;
    setMoving(true);
    // Clamped, so a hard flick arrives without a bounce.
    spring(y, box - to, { velocity, clamp: true }).start(({ finished }) => {
      if (finished) setMoving(false);
    });
  };

  const snapTo = (target: number | null, velocity?: number) => {
    glideTo(target === null ? 0 : (heights[target] ?? 0), velocity);
    const point = target === null ? undefined : snapPoints[target];
    if (point === undefined) onClose();
    else if (target !== index) setActive(point);
    // Rendered even when nothing changed, so a sheet whose parent kept its stop, or kept it open, goes back.
    rerender((n) => n + 1);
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
      y.setValue(box - height);
      if (measured || !atContent) goal.current = height;
      return;
    }
    if (!visible) return;
    // The window changed: the same height shows, measured from the new top.
    if (last.box !== box) y.setValue(box - last.height);
    if (last.box !== box || goal.current !== height) glideTo(height);
  });

  useLayoutEffect(() => hold.setValue(low), [hold, low]);

  const step = (direction: 1 | -1) => {
    const next = stepSnap(heights, index, direction);
    if (next !== index) snapTo(next);
  };

  const drag = {
    onStart: () => {
      caught.current = null;
      y.stopAnimation((at) => {
        caught.current = fromPosition(box - at, limits);
      });
    },
    onMove: (dy: number) => {
      if (caught.current === null) return;
      y.setValue(box - toPosition(caught.current - dy, limits));
      if (!moving) setMoving(true);
    },
    onEnd: (dy: number, vy: number) => {
      const raw = (caught.current ?? height) - dy;
      const shown = toPosition(raw, limits);
      if (!moving && Math.abs(shown - height) < 1 && !vy) return false;
      // How far the sheet itself would go in the next ms, which is less than the finger past an end.
      snapTo(getSnapTarget(shown, vy, heights, canClose, index), shown - toPosition(raw - vy, limits));
      return true;
    },
    onCancel: () => snapTo(index),
  };

  const claimed = useSheetTouch(sheetRef, enabled && visible && mounted, (dy, contentAtStart) => dragsSheet(dy, atTop, contentAtStart));
  useSheetWheel(sheetRef, enabled && visible && mounted, (deltaY) => {
    if (deltaY > 0 && height <= lowest) {
      if (canClose) snapTo(null);
    } else step(deltaY < 0 ? 1 : -1);
  });

  const claimsContent = (dy: number) => (IS_WEB ? claimed.current : scroll.count > 0 && dragsSheet(dy, atTop, scroll.from <= 0));
  const press = () => (atTop ? snapTo(heights.indexOf(Math.min(...heights))) : step(1));
  const latest = useRef({ drag, claimsContent, moving, press });
  latest.current = { drag, claimsContent, moving, press };

  const responders = useMemo(() => {
    let scale = 1;
    let movedAt = 0;
    // PanResponder keeps the last move's speed however long the finger then holds still.
    const release = (g: Parameters<typeof scaleGesture>[0]) => {
      const { dy, vy } = scaleGesture(g, scale);
      return latest.current.drag.onEnd(dy, Date.now() - movedAt > SNAP_HOLD_MS ? 0 : vy);
    };
    const shared = {
      onPanResponderGrant: (e: { currentTarget?: unknown }) => {
        scale = toLayoutScale(e.currentTarget);
        latest.current.drag.onStart();
      },
      onPanResponderMove: (_: unknown, g: Parameters<typeof scaleGesture>[0]) => {
        movedAt = Date.now();
        latest.current.drag.onMove(scaleGesture(g, scale).dy);
      },
      onPanResponderRelease: (_: unknown, g: Parameters<typeof scaleGesture>[0]) => {
        release(g);
      },
      onPanResponderTerminate: () => latest.current.drag.onCancel(),
      onPanResponderTerminationRequest: () => false,
    };
    const header = {
      ...shared,
      // On touch down, as the resizable sheet does; a button in the header sits deeper and still gets its taps.
      onStartShouldSetPanResponder: () => true,
      // Ahead of anything inside while the sheet is on its way, so a touch stops it there.
      onStartShouldSetPanResponderCapture: () => latest.current.moving,
      onMoveShouldSetPanResponder: (_: unknown, g: Parameters<typeof scaleGesture>[0]) => isVerticalDrag(g.dx, g.dy),
    };
    return {
      header: PanResponder.create(header).panHandlers,
      handle: PanResponder.create({
        ...header,
        // Always ahead of the button inside: a quick mouse is off the strip by its first move, which would then be nobody's.
        onStartShouldSetPanResponderCapture: () => true,
        onPanResponderRelease: (_, g) => {
          if (!release(g)) latest.current.press();
        },
      }).panHandlers,
      content: PanResponder.create({
        ...shared,
        // A list that scrolls keeps its drag to the end, even back at its start: React Native's ScrollView won't give it up.
        onStartShouldSetPanResponderCapture: () => {
          scroll.from = scroll.y;
          return false;
        },
        onMoveShouldSetPanResponderCapture: (_, g) => isVerticalDrag(g.dx, g.dy) && latest.current.claimsContent(g.dy),
      }).panHandlers,
    };
  }, [scroll]);

  // The backdrop goes by the stops as they are without the keyboard, so it doesn't change under it.
  const tallest = resolveSnapPoints(snapPoints, { area, room: full, content: content ?? cap });
  const dimTop = box - Math.max(1, ...tallest);
  const dimLow = box - Math.max(1, Math.min(...tallest));
  const drawn = useMemo(() => {
    const translateY = animatedAdd(slide, y);
    // Below `hold` the footer goes down with the sheet: -min(y, hold), in what the native driver can add up.
    // Pulled above its top stop, it rises with the sheet.
    const down = y.interpolate({ inputRange: [0, box], outputRange: [0, box], extrapolate: 'clamp' });
    const above = animatedSubtract(down, hold).interpolate({ inputRange: [-box, 0], outputRange: [box, 0], extrapolate: 'clamp' });
    return {
      frame: { transform: [{ translateY }] },
      dim: {
        opacity:
          dimLow > dimTop
            ? translateY.interpolate({ inputRange: [dimTop, dimLow, box], outputRange: [1, LOWEST_DIM, 0], extrapolate: 'clamp' })
            : translateY.interpolate({ inputRange: [dimTop, box], outputRange: [1, 0], extrapolate: 'clamp' }),
      },
      footer: { transform: [{ translateY: animatedSubtract(above, hold) }] },
    };
  }, [box, dimLow, dimTop, hold, slide, y]);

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
    frameStyle: drawn.frame,
    dimStyle: drawn.dim,
    footerStyle: drawn.footer,
    handleHandlers: responders.handle,
    headerHandlers: responders.header,
    contentHandlers: responders.content,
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
      'aria-valuemin': 0,
      'aria-valuemax': 100,
      'aria-valuenow': percent,
      // For screen readers and keys. A pointer's click (`detail` counts them) follows a release the strip already answered.
      onPress: (e: GestureResponderEvent) => {
        if (!(e?.nativeEvent as { detail?: number } | undefined)?.detail) press();
      },
      // The browser presses a slider with Enter only.
      onKeyDown: (e: KeyDownEvent) => {
        if (!IS_WEB || e.nativeEvent.key !== ' ') {
          adjustable.onKeyDown?.(e);
          return;
        }
        e.preventDefault();
        press();
      },
    },
  };
};
