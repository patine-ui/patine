import { useCallback, useEffect, useState } from 'react';

import { useSlideIn } from '@/core/animation/hooks/useSlideIn';
import { useSwipe } from '@/core/hooks/useSwipe';
import { useDirection } from '@/core/theme/ThemeProvider';
import { addDays, isSameDay, toDateKey } from '@/core/utils/date.utils';
import { ARROW_DIRECTION, DAY_MS, DAYS_PER_WEEK } from '@/pickers/calendar/calendar.constants';
import type { ArrowDirection } from '@/pickers/calendar/calendar.types';
import { canGoToWeek, getWeekStart } from '@/pickers/calendar/calendar.utils';

interface UseWeekNavigationParams {
  anchor: Date;
  firstDayOfWeek: number;
  /** The selection: when it changes from outside to another week, the strip shows that week. */
  followDate: Date | null;
  minDate?: Date;
  maxDate?: Date;
  onWeekChange?: (weekStart: Date) => void;
  animationDuration: number;
}

/** The week shown, the slide between weeks, and the arrows and swipe that change it. */
export const useWeekNavigation = ({
  anchor,
  firstDayOfWeek,
  followDate,
  minDate,
  maxDate,
  onWeekChange,
  animationDuration,
}: UseWeekNavigationParams) => {
  const rtl = useDirection() === 'rtl';
  const [weekStart, setWeekStart] = useState(() => getWeekStart(anchor, firstDayOfWeek));
  const slide = useSlideIn(animationDuration);
  const canPrev = canGoToWeek(weekStart, -1, minDate, maxDate);
  const canNext = canGoToWeek(weekStart, 1, minDate, maxDate);

  const followKey = followDate ? toDateKey(followDate) : '';
  // biome-ignore lint/correctness/useExhaustiveDependencies: only a new date from outside should move the strip, not paging.
  useEffect(() => {
    if (!followDate) return;
    const start = getWeekStart(followDate, firstDayOfWeek);
    if (!isSameDay(start, weekStart)) setWeekStart(start);
  }, [followKey, firstDayOfWeek]);

  const goWeek = useCallback(
    (delta: number) => {
      if ((delta < 0 && !canPrev) || (delta > 0 && !canNext)) return;
      const next = addDays(weekStart, delta * DAYS_PER_WEEK);
      setWeekStart(next);
      onWeekChange?.(next);
      slide.from(delta);
    },
    [canNext, canPrev, onWeekChange, slide, weekStart]
  );

  /** Turns to `date`'s week, as the arrows do. Rounded, since a week with a clock change isn't 7 × 24 hours. */
  const goToDate = (date: Date) =>
    goWeek(Math.round((getWeekStart(date, firstDayOfWeek).getTime() - weekStart.getTime()) / (DAYS_PER_WEEK * DAY_MS)));

  const panHandlers = useSwipe(goWeek);

  return {
    weekStart,
    /** Shows the week holding `date`, without the slide or `onWeekChange`: for a calendar folding into it. */
    showWeek: (date: Date) => setWeekStart(getWeekStart(date, firstDayOfWeek)),
    goToDate,
    rtl: rtl,
    slideStyle: slide.style,
    panHandlers,
    isArrowDisabled: (direction: ArrowDirection) => (direction === ARROW_DIRECTION.prev ? !canPrev : !canNext),
    onArrowPress: (direction: ArrowDirection) => goWeek(direction === ARROW_DIRECTION.prev ? -1 : 1),
  };
};
