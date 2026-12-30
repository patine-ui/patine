import { useMemo, useRef, useState } from 'react';
import type { HostInstance, LayoutChangeEvent, PointerEvent } from 'react-native';

import { adjustableProps } from '@/core/a11y/adjustable.utils';
import { onJS } from '@/core/animation/feel.utils';
import { useCalls } from '@/core/animation/hooks/useCalls';
import { useDragGesture } from '@/core/animation/hooks/useDragGesture';
import { IS_WEB } from '@/core/core.constants';
import { useFeedback } from '@/core/feedback/FeedbackScope';
import { useControllableState } from '@/core/hooks/useControllableState';
import { useDirection, useLabels } from '@/core/theme/ThemeProvider';
import type { Theme } from '@/core/theme/theme.types';
import { formText } from '@/core/utils/form.utils';
import { toLayoutScale } from '@/core/utils/touch.utils';
import { toFraction } from '@/core/utils/track.utils';
import { DEFAULT_RATING_MAX, DEFAULT_RATING_SIZE, DEFAULT_RATING_STEP, RATING_SLOP } from '@/inputs/rating/rating.constants';
import type { RatingProps, RatingState } from '@/inputs/rating/rating.types';
import { fitSize, formatRating, getFills, isHugging, isOnStars, ratingAt, stepRating } from '@/inputs/rating/rating.utils';

/**
 * The rating and what the row shows: a drag previews its value and commits on release, and on the web the pointer
 * previews the value a click would pick.
 */
export const useRating = (props: RatingProps, theme: Theme): RatingState => {
  const { giveTick } = useFeedback();
  const rtl = useDirection() === 'rtl';
  const {
    max = DEFAULT_RATING_MAX,
    step = DEFAULT_RATING_STEP,
    size: asked = DEFAULT_RATING_SIZE,
    readOnly = false,
    disabled = false,
    formatValue = formatRating,
    'aria-label': accessibilityLabelProp,
  } = props;
  const words = useLabels();
  const accessibilityLabel = accessibilityLabelProp ?? words.rating;
  const gap = theme.spacing.xs;
  const [room, setRoom] = useState(0);
  const size = fitSize(asked, { gap, max }, room);
  const geometry = {
    size,
    gap,
    max,
    step,
  };
  const interactive = !readOnly && !disabled;
  const [value, commit, , reset] = useControllableState(props.value, props.defaultValue ?? 0, props.onValueChange);
  const [drag, setDrag] = useState<number | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  // The drag reads this between renders, so a fast one never commits a stale value.
  const live = useRef<number | null>(null);
  const ticked = useRef(false);
  const node = useRef<HostInstance>(null);
  const width = useRef(0);

  const set = (next: number) => {
    if (next === value) return;
    commit(next);
    // A drag has ticked its way here.
    if (!ticked.current) giveTick(next / max);
  };
  // Touches come in screen coordinates; the stars run from the row's start, which is the right edge in RTL.
  const xAt = (fraction: number) => (rtl ? 1 - fraction : fraction) * width.current;
  const show = (next: number | null) => {
    live.current = next;
    setDrag(next);
  };
  const calls = useCalls({
    // A row wider than its stars ignores touches in the empty space after them; a drag that starts on a star can still run past it.
    grab: (at: number) => {
      const x = xAt(toFraction(at, width.current));
      if (isOnStars(x, geometry)) show(ratingAt(x, geometry));
    },
    move: (at: number) => {
      if (live.current === null) return;
      const next = ratingAt(xAt(toFraction(at, width.current)), geometry);
      if (next === live.current) return;
      ticked.current = true;
      giveTick(next / max);
      show(next);
    },
    // Before `release`, which a scroll that took the finger comes to as well.
    commit: () => {
      if (live.current !== null) set(live.current);
    },
    release: () => {
      ticked.current = false;
      show(null);
    },
  });
  const hands = useMemo(
    () => ({
      onGrab: (at: number) => {
        'worklet';
        onJS(calls.grab)(at);
      },
      onMove: (_: number, at: number) => {
        'worklet';
        onJS(calls.move)(at);
      },
      onTap: () => {
        'worklet';
        onJS(calls.commit)();
      },
      onRelease: (_distance: number, _speed: number, moved: boolean, taken: boolean) => {
        'worklet';
        if (moved && !taken) onJS(calls.commit)();
        onJS(calls.release)();
      },
      scaleOf: IS_WEB ? () => toLayoutScale(node.current) : undefined,
    }),
    [calls]
  );
  const gesture = useDragGesture({ axis: 'x', enabled: interactive, slop: RATING_SLOP, ...hands });
  const hoverAt = (offsetX: number) => {
    const x = xAt(toFraction(offsetX, width.current));
    setHover(isOnStars(x, geometry) ? ratingAt(x, geometry) : null);
  };

  const valueText = formatValue(value, max);
  const shown = drag ?? hover ?? value;

  return {
    items: getFills(shown, max).map((fill, index) => ({
      key: String(index),
      index,
      fill,
    })),
    gap,
    size,
    interactive,
    a11y: readOnly
      ? {
          accessible: true,
          role: 'img' as const,
          'aria-label': accessibilityLabel,
          'aria-valuetext': valueText,
        }
      : adjustableProps({
          label: accessibilityLabel,
          valueText,
          now: value,
          min: 0,
          max,
          disabled,
          onStep: (direction) => set(stepRating(value, direction, step, max)),
          onMin: () => set(0),
          onMax: () => set(max),
        }),
    node,
    form: { value: () => (value > 0 ? formText(value) : null), onReset: reset },
    gesture,
    // offsetX is on the row, as the stars let the pointer through.
    hoverHandlers: interactive
      ? {
          onPointerMove: (e: PointerEvent) => hoverAt(e.nativeEvent.offsetX),
          onPointerLeave: () => setHover(null),
        }
      : undefined,
    onLayout: (e: LayoutChangeEvent) => {
      width.current = e.nativeEvent.layout.width;
      if (!isHugging(width.current, geometry)) setRoom(width.current);
    },
  };
};
