import { useEffect, useMemo, useRef, useState } from 'react';
import type { Animated } from 'react-native';

import { announce } from '@/core/a11y/a11y.utils';
import { catchValue, spring, timing, useAnimatedValue, usePresence, useReducedMotion } from '@/core/animation';
import { IS_WEB } from '@/core/core.constants';
import { useDrag } from '@/core/hooks/useDrag';
import { getSwipeDelta } from '@/core/utils/swipe.utils';
import { TOAST_ENTER_OFFSET, TOAST_POSITION } from '@/feedback/toast/toast.constants';
import type { ToastData, ToastPosition } from '@/feedback/toast/toast.types';
import { dismissToast, getToastAnnouncement, getToastDuration, isAssertive, removeToast } from '@/feedback/toast/toast.utils';
import { useToastTimer } from './useToastTimer';

interface Options {
  /** The Toaster's default duration */
  duration: number;
  animationDuration: number;
  position: ToastPosition;
}

/**
 * One toast's life: it slides in (fades only when reducing motion), closes on its timer, which pauses while it's touched or
 * hovered, swipes away sideways, and on iOS and Android has the screen reader say it.
 */
export const useToastItem = (t: ToastData, { duration, animationDuration, position }: Options) => {
  const [hovered, setHovered] = useState(false);
  const [pressed, setPressed] = useState(false);
  const reduceMotion = useReducedMotion();
  const drag = useAnimatedValue(0);
  /** Where the toast was when it was caught, or null until the native driver says (and until it's ever touched). */
  const caughtAt = useRef<number | null>(null);
  const presence = usePresence({
    visible: t.open,
    duration: animationDuration,
    onHidden: () => removeToast(t.id),
  });
  const dismiss = () => dismissToast(t.id);

  useToastTimer(getToastDuration(t, duration), hovered || pressed || !t.open, t, dismiss);

  // Native live regions don't read a view that's just been added; the web's role="status" and role="alert" do.
  const announcement = getToastAnnouncement(t);
  useEffect(() => {
    if (IS_WEB || !t.open) return;
    announce(announcement, { assertive: isAssertive(t.type) });
  }, [announcement, t.open, t.type]);

  // Reopened while it was being thrown off (a promise settled): bring it back.
  useEffect(() => {
    if (t.open && caughtAt.current !== null) timing(drag, 0, { duration: animationDuration }).start();
  }, [animationDuration, drag, t.open]);

  const panHandlers = useDrag({
    onStart: () => {
      setPressed(true);
      caughtAt.current = null;
      catchValue(drag, (at) => {
        caughtAt.current = at;
      });
    },
    onMove: ({ dx }) => {
      if (caughtAt.current !== null) drag.setValue(caughtAt.current + dx);
    },
    onEnd: ({ dx, vx }) => {
      setPressed(false);
      const at = (caughtAt.current ?? 0) + dx;
      if (!getSwipeDelta(at, vx, false)) {
        spring(drag, 0, { velocity: vx }).start();
        return;
      }
      dismiss();
      // Thrown, it keeps going while it fades.
      if (!reduceMotion && at * vx > 0) spring(drag, at + vx * animationDuration, { velocity: vx }).start();
    },
    onCancel: () => {
      setPressed(false);
      spring(drag, 0).start();
    },
  });

  const enterFrom = reduceMotion ? 0 : position === TOAST_POSITION.top ? -TOAST_ENTER_OFFSET : TOAST_ENTER_OFFSET;
  const style: {
    opacity: Animated.Value;
    transform: ({ translateY: Animated.AnimatedInterpolation<number> } | { translateX: Animated.Value })[];
  } = useMemo(
    () => ({
      opacity: presence.progress,
      transform: [
        { translateY: presence.progress.interpolate<number>({ inputRange: [0, 1], outputRange: [enterFrom, 0] }) },
        { translateX: drag },
      ],
    }),
    [drag, enterFrom, presence.progress]
  );

  return {
    mounted: presence.mounted,
    style,
    dismiss,
    onAction: () => {
      t.action?.onPress();
      dismissToast(t.id, true);
    },
    handlers: {
      ...panHandlers,
      onTouchStart: () => setPressed(true),
      onTouchEnd: () => setPressed(false),
      onTouchCancel: () => setPressed(false),
      onPointerEnter: () => setHovered(true),
      onPointerLeave: () => setHovered(false),
      onAccessibilityEscape: dismiss,
    },
  };
};
