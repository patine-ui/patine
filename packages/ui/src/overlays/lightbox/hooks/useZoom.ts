import { useEffect, useRef, useState } from 'react';
import type { GestureResponderEvent, LayoutChangeEvent, NativeTouchEvent } from 'react-native';

import { useSharedValue } from 'react-native-reanimated';

import { holdAt, springTo } from '@/core/animation/feel.utils';
import { useDragClick } from '@/core/animation/hooks/useDragClick';
import { IS_WEB } from '@/core/core.constants';
import type { HostRef, PanHandlers } from '@/core/core.types';
import { createPanResponder } from '@/core/utils/pan.utils';
import { isVerticalSwipe } from '@/core/utils/swipe.utils';
import { toLayoutScale } from '@/core/utils/touch.utils';
import { DOUBLE_TAP_MS } from '@/overlays/lightbox/lightbox.constants';
import type { ZoomableImageProps, ZoomState } from '@/overlays/lightbox/lightbox.types';
import { clampPan, doubleTapZoom, shouldDismiss, touchCenter, touchDistance, zoomAround } from '@/overlays/lightbox/lightbox.utils';

const REST: ZoomState = { scale: 1, x: 0, y: 0 };
const point = (t: NativeTouchEvent) => ({
  x: t.locationX,
  y: t.locationY,
});

/** Where on the image a press was. A browser's click doesn't say, only where on the page. */
const tapPoint = ({ nativeEvent, currentTarget }: GestureResponderEvent) => {
  const { clientX, clientY } = nativeEvent as unknown as { clientX?: number; clientY?: number };
  const box = (
    currentTarget as unknown as { getBoundingClientRect?: () => { left: number; top: number } } | null
  )?.getBoundingClientRect?.();
  if (!IS_WEB || clientX === undefined || clientY === undefined || !box) return point(nativeEvent);
  const scale = toLayoutScale(currentTarget);
  return {
    x: (clientX - box.left) * scale,
    y: (clientY - box.top) * scale,
  };
};

type Params = Pick<ZoomableImageProps, 'active' | 'command' | 'swipeToClose' | 'pulled' | 'spring' | 'onZoomChange' | 'onDismiss'>;

/**
 * One image's pinch, pan and double tap, and the drag down that closes the viewer. Swipes sideways at rest are left to
 * the pager; once zoomed, every drag pans the image instead.
 */
export const useZoom = ({ active, command, swipeToClose, pulled, spring, onZoomChange, onDismiss }: Params) => {
  const scale = useSharedValue(1);
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const [zoomed, setZoomed] = useState(false);
  const size = useRef({ width: 0, height: 0 });
  const state = useRef<ZoomState>(REST);
  const g = useRef({
    start: REST,
    distance: 0,
    touches: 0,
    dx: 0,
    dy: 0,
    caught: 0,
    mode: null as 'zoom' | 'dismiss' | null,
    tap: 0,
  }).current;
  const latest = useRef({ swipeToClose, onZoomChange, onDismiss, spring });
  latest.current = { swipeToClose, onZoomChange, onDismiss, spring };

  const show = (next: ZoomState, animated: boolean) => {
    state.current = next;
    for (const [value, to] of [
      [scale, next.scale],
      [x, next.x],
      [y, next.y],
    ] as const) {
      if (animated) springTo(value, to, latest.current.spring);
      else value.set(to);
    }
    const isZoomed = next.scale > 1;
    setZoomed((was) => {
      if (was !== isZoomed) latest.current.onZoomChange(isZoomed);
      return isZoomed;
    });
  };

  // Leaving an image resets it; a key's zoom applies to the image in view.
  // biome-ignore lint/correctness/useExhaustiveDependencies: `show` reads refs.
  useEffect(() => {
    if (!active && state.current.scale !== 1) show(REST, false);
  }, [active]);
  // biome-ignore lint/correctness/useExhaustiveDependencies: run once per command.
  useEffect(() => {
    if (active && command) show(zoomAround(state.current, command.scale, { x: 0, y: 0 }, size.current), true);
  }, [command?.id]);

  /** Re-anchors the gesture when a finger lands or lifts, so the image doesn't jump. */
  const rebase = (touches: readonly NativeTouchEvent[], dx: number, dy: number) => {
    // Where the image is drawn, not where it's going: caught on its way, it stays under the fingers.
    g.start = { scale: holdAt(scale), x: holdAt(x), y: holdAt(y) };
    state.current = g.start;
    g.touches = touches.length;
    g.dx = dx;
    g.dy = dy;
    const [a, b] = touches;
    if (a && b) g.distance = touchDistance(point(a), point(b));
  };

  const root = useRef<HostRef>(null);
  const click = useDragClick(root, IS_WEB);
  const responder = useRef(
    createPanResponder({
      onStartShouldSetPanResponder: (e) => e.nativeEvent.touches.length === 2,
      onMoveShouldSetPanResponder: (e, gesture) =>
        e.nativeEvent.touches.length === 2 ||
        state.current.scale > 1 ||
        (latest.current.swipeToClose && gesture.dy > 0 && isVerticalSwipe(gesture.dx, gesture.dy)),
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (e, gesture) => {
        click.hold();
        g.mode = e.nativeEvent.touches.length === 2 || state.current.scale > 1 ? 'zoom' : 'dismiss';
        g.caught = holdAt(pulled);
        rebase(e.nativeEvent.touches, gesture.dx, gesture.dy);
      },
      onPanResponderMove: (e: GestureResponderEvent, gesture) => {
        const { touches } = e.nativeEvent;
        if (g.mode === 'dismiss') {
          pulled.set(Math.max(0, g.caught + gesture.dy));
          return;
        }
        if (touches.length !== g.touches) rebase(touches, gesture.dx, gesture.dy);
        const [a, b] = touches;
        const { width, height } = size.current;
        const panned = { ...g.start, x: g.start.x + gesture.dx - g.dx, y: g.start.y + gesture.dy - g.dy };
        if (a && b && g.distance > 0) {
          const center = touchCenter(point(a), point(b));
          const focal = { x: center.x - width / 2, y: center.y - height / 2 };
          show(zoomAround(panned, (g.start.scale * touchDistance(point(a), point(b))) / g.distance, focal, size.current), false);
        } else show(clampPan(panned, size.current), false);
      },
      onPanResponderRelease: (_, gesture) => {
        if (g.mode === 'dismiss') {
          const at = Math.max(0, g.caught + gesture.dy);
          if (shouldDismiss(at, gesture.vy)) {
            // It leaves the way it was thrown, while the viewer fades.
            springTo(pulled, size.current.height, latest.current.spring, { velocity: gesture.vy, clamp: true });
            latest.current.onDismiss();
          } else springTo(pulled, 0, latest.current.spring, { velocity: gesture.vy });
        }
        g.mode = null;
        click.release();
      },
      onPanResponderTerminate: () => {
        click.release();
        g.mode = null;
        springTo(pulled, 0, latest.current.spring);
      },
    })
  ).current;

  return {
    root,
    scale,
    x,
    y,
    zoomed,
    panHandlers: responder.panHandlers as PanHandlers,
    onLayout: (e: LayoutChangeEvent) => {
      size.current = { width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height };
    },
    /** A mouse's click, or a second tap soon after the first, zooms in there, or back out. */
    onPress: (e: GestureResponderEvent) => {
      const now = Date.now();
      const second = now - g.tap < DOUBLE_TAP_MS;
      g.tap = now;
      if ((e.nativeEvent as { pointerType?: string }).pointerType === 'mouse') {
        // The second of a double click.
        if (second) return;
      } else if (!second) return;
      else g.tap = 0;
      show(doubleTapZoom(state.current, tapPoint(e), size.current), true);
    },
  };
};
