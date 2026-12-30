import { useCallback, useEffect, useMemo, useState } from 'react';

import type { SpringShape } from '@/core/animation/animation.types';
import { useSpringSlide } from '@/core/animation/hooks/useSpringSlide';
import { useSwipe } from '@/core/hooks/useSwipe';
import { useDirection } from '@/core/theme/ThemeProvider';
import { addDays, isSameDay, toDateKey } from '@/core/utils/date.utils';
import { ARROW_DIRECTION, DAY_MS, DAYS_PER_WEEK } from '@/pickers/calendar/calendar.constants';
import type { ArrowDirection } from '@/pickers/calendar/calendar.types';
import { canGoToWeek, getWeekStart, realignWeek } from '@/pickers/calendar/calendar.utils';

interface UseWeekNavigationParams {
  anchor: Date;
  firstDayOfWeek: number;
  /** The selection: when it changes from outside to another week, the strip shows that week. */
  followDate: Date | null;
  minDate?: Date;
  maxDate?: Date;
  onWeekChange?: (weekStart: Date) => void;
  spring: SpringShape;
}

/** The week shown, the slide between weeks, and the arrows and swipe that change it. */
export const useWeekNavigation = ({
  anchor,
  firstDayOfWeek,
  followDate,
  minDate,
  maxDate,
  onWeekChange,
  spring,
}: UseWeekNavigationParams) => {
  const rtl = useDirection() === 'rtl';
  const [kept, setWeekStart] = useState(() => getWeekStart(anchor, firstDayOfWeek));
  // The names over the days turn at once when the week starts on another day, so the days do too, round the day they were shown for.
  // biome-ignore lint/correctness/useExhaustiveDependencies: a new anchor doesn't move the strip.
  const weekStart = useMemo(() => realignWeek(kept, firstDayOfWeek, followDate ?? anchor), [kept, firstDayOfWeek]);
  const slide = useSpringSlide(spring);
  const canGo = useCallback((delta: number) => canGoToWeek(weekStart, delta < 0 ? -1 : 1, minDate, maxDate), [maxDate, minDate, weekStart]);

  const followKey = followDate ? toDateKey(followDate) : '';
  // biome-ignore lint/correctness/useExhaustiveDependencies: only a new date from outside should move the strip, not paging.
  useEffect(() => {
    if (!followDate) return;
    const start = getWeekStart(followDate, firstDayOfWeek);
    if (!isSameDay(start, weekStart)) setWeekStart(start);
  }, [followKey, firstDayOfWeek]);

  const goWeek = useCallback(
    (delta: number) => {
      if (delta && !canGo(delta)) return;
      const next = addDays(weekStart, delta * DAYS_PER_WEEK);
      setWeekStart(next);
      onWeekChange?.(next);
      slide.from(delta);
    },
    [canGo, onWeekChange, slide, weekStart]
  );

  /** Turns to `date`'s week, as the arrows do. Rounded, since a week with a clock change isn't 7 × 24 hours. */
  const goToDate = (date: Date) =>
    goWeek(Math.round((getWeekStart(date, firstDayOfWeek).getTime() - weekStart.getTime()) / (DAYS_PER_WEEK * DAY_MS)));

  const panHandlers = useSwipe({ canGo, go: goWeek, slide });

  return {
    weekStart,
    /** Shows the week holding `date`, without the slide or `onWeekChange`: for a calendar folding into it. */
    showWeek: (date: Date) => setWeekStart(getWeekStart(date, firstDayOfWeek)),
    goToDate,
    rtl,
    slideStyle: slide.style,
    panHandlers,
    isArrowDisabled: (direction: ArrowDirection) => !canGo(direction === ARROW_DIRECTION.prev ? -1 : 1),
    onArrowPress: (direction: ArrowDirection) => goWeek(direction === ARROW_DIRECTION.prev ? -1 : 1),
  };
};
