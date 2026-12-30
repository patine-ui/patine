import { useEffect, useId, useMemo } from 'react';

import { PICKER_DISPLAY } from '@/core/core.constants';
import { useDrawnLocale } from '@/core/hooks/useDrawnLocale';
import { usePlatform } from '@/core/theme/ThemeProvider';
import { useFieldSheet } from '@/overlays/sheet/hooks/useFieldSheet';
import { CALENDAR_MODE } from '@/pickers/calendar/calendar.constants';
import type { CalendarViewValue } from '@/pickers/calendar/hooks/useCalendarView';
import type { DateDraft, DatePickerSheetProps } from '@/pickers/date/date.types';
import { getSheetDisplay } from '@/pickers/date/date.utils';
import { canTypeDate, canTypeIn, getTypedRules } from '@/pickers/date/typed.utils';
import { useFieldTyping } from './useFieldTyping';
import { useKeyboardUp } from './useKeyboardUp';
import { useTypedDate } from './useTypedDate';

const STILL: CalendarViewValue = {};

/** The text over a sheet's calendar: the field's own when it is typed in there, else one for the head of the sheet. */
export const useSheetTyping = (props: DatePickerSheetProps) => {
  const { open = false, value, mode = CALENDAR_MODE.single, onConfirm, presentation } = props;
  const locale = useDrawnLocale(props.locale);
  const platform = usePlatform();
  const messageId = useId();
  const fieldTyping = useFieldTyping();
  const field = useFieldSheet();
  const can =
    canTypeDate({ ...props, display: getSheetDisplay(mode, props.display ?? PICKER_DISPLAY.calendar) }) &&
    canTypeIn(presentation ?? field?.presentation, platform);
  const own = useTypedDate({
    ...getTypedRules(props, locale),
    value: value as DateDraft | undefined,
    onCommit: onConfirm as (next: DateDraft) => void,
  });
  const typed = fieldTyping?.typed ?? (can ? own : null);
  const keyboard = useKeyboardUp(open && can);

  // Closed any way at all, it opens again on the value.
  const forget = fieldTyping ? fieldTyping.typed.forget : own.cancel;
  // biome-ignore lint/correctness/useExhaustiveDependencies: only as it closes, or starts on another kind of value.
  useEffect(() => {
    if (!open) forget();
  }, [open, mode]);

  const follow = typed?.follow;
  const folded = can && !fieldTyping ? keyboard : undefined;
  const view = useMemo<CalendarViewValue>(() => (follow || folded !== undefined ? { follow, folded } : STILL), [follow, folded]);
  return {
    typed,
    locale,
    view,
    line: fieldTyping?.line,
    messageId: fieldTyping?.messageId ?? messageId,
  };
};
