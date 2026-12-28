import { useEffect, useRef, useState } from 'react';
import type { PointerEvent } from 'react-native';

import { announce } from '@/core/a11y/a11y.utils';
import type { SpringShape } from '@/core/animation/animation.types';
import { holdAt, springTo } from '@/core/animation/feel.utils';
import { useArriveStyle } from '@/core/animation/hooks/useArriveStyle';
import { useNudgeStyle } from '@/core/animation/hooks/useNudgeStyle';
import { useReducedMotion } from '@/core/animation/hooks/useReducedMotion';
import { useSpringPresence } from '@/core/animation/hooks/useSpringPresence';
import { useSpringTo } from '@/core/animation/hooks/useSpringTo';
import { IS_WEB } from '@/core/core.constants';
import { useFeedback } from '@/core/feedback/FeedbackScope';
import { useDrag } from '@/core/hooks/useDrag';
import { GRAB_HAND } from '@/core/utils/cursor.utils';
import { getSwipeDelta } from '@/core/utils/swipe.utils';
import {
  THROW_MS,
  TOAST_ENTER_OFFSET,
  TOAST_ENTER_SCALE,
  TOAST_FEEDBACK,
  TOAST_HOVER_RISE,
  TOAST_POSITION,
} from '@/feedback/toast/toast.constants';
import type { ToastData, ToastPosition } from '@/feedback/toast/toast.types';
import { dismissToast, getToastAnnouncement, getToastDuration, isAssertive, removeToast } from '@/feedback/toast/toast.utils';
import { useToastTimer } from './useToastTimer';

interface Options {
  /** The Toaster's default duration */
  duration: number;
  spring: SpringShape;
  position: ToastPosition;
}

/**
 * One toast's life: it lands on the `heavy` spring (at once when reducing motion), closes on its timer, which pauses while it's touched or
 * hovered, swipes away sideways, and on iOS and Android has the screen reader say it.
 */
export const useToastItem = (t: ToastData, { duration, spring, position }: Options) => {
  const { giveFeedback } = useFeedback();
  const [hovered, setHovered] = useState(false);
  const [pressed, setPressed] = useState(false);
  const reduceMotion = useReducedMotion();
  const drag = useSpringTo(0, spring);
  /** Where the toast was when it was caught; null until it's ever touched. */
  const caughtAt = useRef<number | null>(null);
  const presence = useSpringPresence({
    visible: t.open,
    spring,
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

  // A message that arrives, or a promise that settles, is heard once.
  useEffect(() => {
    const event = TOAST_FEEDBACK[t.type];
    if (t.open && event) giveFeedback(event);
  }, [t.open, t.type, giveFeedback]);
  // Reopened while it was being thrown off (a promise settled): bring it back.
  useEffect(() => {
    if (t.open && caughtAt.current !== null) springTo(drag, 0, spring);
  }, [drag, spring, t.open]);

  const panHandlers = useDrag({
    onStart: () => {
      setPressed(true);
      caughtAt.current = holdAt(drag);
    },
    onMove: ({ dx }) => {
      if (caughtAt.current !== null) drag.set(caughtAt.current + dx);
    },
    onEnd: ({ dx, vx }) => {
      setPressed(false);
      const at = (caughtAt.current ?? 0) + dx;
      if (!getSwipeDelta(at, vx, false)) {
        springTo(drag, 0, spring, { velocity: vx });
        return;
      }
      giveFeedback('dismiss');
      dismiss();
      // Thrown, it keeps going while it fades.
      if (!reduceMotion && at * vx > 0) springTo(drag, at + vx * THROW_MS, spring, { velocity: vx });
    },
    onCancel: () => {
      setPressed(false);
      springTo(drag, 0, spring);
    },
  });

  const style = useArriveStyle(presence.progress, {
    y: position === TOAST_POSITION.top ? -TOAST_ENTER_OFFSET : TOAST_ENTER_OFFSET,
    scaleFrom: TOAST_ENTER_SCALE,
    drag,
  });

  const risen = useNudgeStyle(hovered && !pressed ? -TOAST_HOVER_RISE : 0, spring, 'y');

  return {
    hovered,
    risen,
    mounted: presence.mounted,
    style,
    dismiss,
    onAction: () => {
      t.action?.onPress();
      dismissToast(t.id, true);
    },
    handlers: {
      ...panHandlers,
      ...GRAB_HAND,
      onTouchStart: () => setPressed(true),
      onTouchEnd: () => setPressed(false),
      onTouchCancel: () => setPressed(false),
      onPointerEnter: (e: PointerEvent) => {
        if (e.nativeEvent.pointerType !== 'touch') setHovered(true);
      },
      onPointerLeave: () => setHovered(false),
      onAccessibilityEscape: dismiss,
    },
  };
};
