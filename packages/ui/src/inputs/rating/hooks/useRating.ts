import { useRef, useState } from 'react';
import type { LayoutChangeEvent, PointerEvent } from 'react-native';

import { adjustableProps } from '@/core/a11y/adjustable.utils';
import { useFeedback } from '@/core/feedback/FeedbackScope';
import { useControllableState } from '@/core/hooks/useControllableState';
import { useTrackPan } from '@/core/hooks/useTrackPan';
import { useDirection, useLabels } from '@/core/theme/ThemeProvider';
import type { Theme } from '@/core/theme/theme.types';
import { toFraction } from '@/core/utils/track.utils';
import { DEFAULT_RATING_MAX, DEFAULT_RATING_SIZE, DEFAULT_RATING_STEP } from '@/inputs/rating/rating.constants';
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
  const [value, commit] = useControllableState(props.value, props.defaultValue ?? 0, props.onValueChange);
  const [drag, setDrag] = useState<number | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  // The pan reads these between renders, so a fast drag never commits a stale value.
  const live = useRef<number | null>(null);
  const grabbed = useRef(false);
  const width = useRef(0);

  const set = (next: number) => {
    if (next === value) return;
    commit(next);
    // A drag has ticked its way here.
    if (drag === null) giveTick(next / max);
  };
  // Touches come in screen coordinates; the stars run from the row's start, which is the right edge in RTL.
  const xAt = (fraction: number) => (rtl ? 1 - fraction : fraction) * width.current;
  const moveTo = (fraction: number) => {
    if (!grabbed.current) return;
    const next = ratingAt(xAt(fraction), geometry);
    if (next !== live.current) giveTick(next / max);
    live.current = next;
    setDrag(next);
  };
  const pan = useTrackPan({
    // A row wider than its stars ignores touches in the empty space after them; a drag that starts on a star can still run past it.
    onStart: (fraction) => {
      grabbed.current = isOnStars(xAt(fraction), geometry);
      moveTo(fraction);
    },
    onMove: moveTo,
    onEnd: () => {
      const next = live.current;
      live.current = null;
      grabbed.current = false;
      setDrag(null);
      if (next !== null) set(next);
    },
  });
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
    panHandlers: interactive ? pan.panHandlers : undefined,
    // offsetX is on the row, as the stars let the pointer through.
    hoverHandlers: interactive
      ? {
          onPointerMove: (e: PointerEvent) => hoverAt(e.nativeEvent.offsetX),
          onPointerLeave: () => setHover(null),
        }
      : undefined,
    onLayout: (e: LayoutChangeEvent) => {
      pan.onLayout(e);
      width.current = e.nativeEvent.layout.width;
      if (!isHugging(width.current, geometry)) setRoom(width.current);
    },
  };
};
