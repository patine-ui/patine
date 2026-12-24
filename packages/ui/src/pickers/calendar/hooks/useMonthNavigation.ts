import { useCallback, useEffect, useState } from 'react';

import type { SpringShape } from '@/core/animation/animation.types';
import { useSpringSlide } from '@/core/animation/hooks/useSpringSlide';
import { useSwipe } from '@/core/hooks/useSwipe';
import { useDirection } from '@/core/theme/ThemeProvider';
import { addMonths, isSameMonth, startOfMonth, toDateKey } from '@/core/utils/date.utils';
import { ARROW_DIRECTION, CALENDAR_VIEW, NEXT_VIEW } from '@/pickers/calendar/calendar.constants';
import type { ArrowDirection, CalendarView } from '@/pickers/calendar/calendar.types';
import { canGoToMonth, shiftMonthForView } from '@/pickers/calendar/calendar.utils';

interface UseMonthNavigationParams {
  anchor: Date;
  /** The selected day, or a range's start: when it changes from outside or from a preset, the calendar shows its month. */
  followDate: Date | null;
  minDate?: Date;
  maxDate?: Date;
  onMonthChange?: (month: Date) => void;
  spring: SpringShape;
}

/** Visible month, day/month/year view, slide animation between months and swipe to change month. */
export const useMonthNavigation = ({ anchor, followDate, minDate, maxDate, onMonthChange, spring }: UseMonthNavigationParams) => {
  const rtl = useDirection() === 'rtl';
  const [month, setMonth] = useState(anchor);
  const [view, setView] = useState<CalendarView>(CALENDAR_VIEW.days);
  const slide = useSpringSlide(spring);

  const canGo = useCallback((delta: number) => canGoToMonth(month, delta < 0 ? -1 : 1, minDate, maxDate), [maxDate, minDate, month]);

  const followKey = followDate ? toDateKey(followDate) : '';
  // biome-ignore lint/correctness/useExhaustiveDependencies: only a new date from outside should move the calendar, not paging.
  useEffect(() => {
    if (followDate && view === CALENDAR_VIEW.days && !isSameMonth(followDate, month)) setMonth(startOfMonth(followDate));
  }, [followKey]);

  const goMonth = useCallback(
    (delta: number) => {
      if (delta && !canGo(delta)) return;
      const next = addMonths(month, delta);
      setMonth(next);
      onMonthChange?.(next);
      slide.from(delta);
    },
    [canGo, month, onMonthChange, slide]
  );

  /** Turns to `date`'s month, as the arrows do. */
  const goToDate = (date: Date) => goMonth((date.getFullYear() - month.getFullYear()) * 12 + date.getMonth() - month.getMonth());

  const panHandlers = useSwipe({ canGo, go: goMonth, slide });

  const isArrowDisabled = useCallback(
    (direction: ArrowDirection) => view === CALENDAR_VIEW.days && !canGo(direction === ARROW_DIRECTION.prev ? -1 : 1),
    [canGo, view]
  );

  const onArrowPress = useCallback(
    (direction: ArrowDirection) => {
      const delta = direction === ARROW_DIRECTION.prev ? -1 : 1;
      if (view === CALENDAR_VIEW.days) goMonth(delta);
      else setMonth(shiftMonthForView(view, month, delta));
    },
    [goMonth, month, view]
  );

  const cycleView = useCallback(() => setView((current) => NEXT_VIEW[current]), []);

  const pickMonth = useCallback(
    (monthIndex: number) => {
      const next = new Date(month.getFullYear(), monthIndex, 1);
      setMonth(next);
      onMonthChange?.(next);
      setView(CALENDAR_VIEW.days);
    },
    [month, onMonthChange]
  );

  const pickYear = useCallback(
    (year: number) => {
      setMonth(new Date(year, month.getMonth(), 1));
      setView(CALENDAR_VIEW.months);
    },
    [month]
  );

  return {
    month,
    /** Shows `date`'s month, without the slide or `onMonthChange`: for a week opening into it. */
    showMonth: (date: Date) => setMonth(startOfMonth(date)),
    goToDate,
    view,
    rtl,
    slideStyle: slide.style,
    panHandlers,
    isArrowDisabled,
    onArrowPress,
    cycleView,
    pickMonth,
    pickYear,
  };
};
