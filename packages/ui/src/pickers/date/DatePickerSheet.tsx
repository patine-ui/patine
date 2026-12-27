import { PICKER_DISPLAY } from '@/core/core.constants';
import { PickerSheet, useDraft } from '@/overlays/sheet';
import { SheetContent } from '@/overlays/sheet/SheetContent';
import { Calendar } from '@/pickers/calendar/Calendar';
import { CALENDAR_MODE } from '@/pickers/calendar/calendar.constants';
import type { CalendarSelectionProps } from '@/pickers/calendar/calendar.types';
import { DateWheelPicker } from './DateWheelPicker';
import type { DateDraft, DatePickerSheetProps } from './date.types';
import { getEmptyDraft, getSheetDisplay, isDraftReady } from './date.utils';

export const DatePickerSheet = (props: DatePickerSheetProps) => {
  const {
    open: visible = false,
    onOpenChange,
    title,
    confirmLabel,
    cancelLabel,
    showCancel,
    presentation,
    sheetProps,
    theme,
    display: displayProp = PICKER_DISPLAY.calendar,
    wheelProps,
    confirmOnSelect,
    mode = CALENDAR_MODE.single,
    value,
    onConfirm,
    ...calendarProps
  } = props;
  const onClose = () => onOpenChange?.(false);
  const display = getSheetDisplay(mode, displayProp);
  // The sheet holds whichever value shape the mode uses; `mode` ties value, draft and onConfirm together, so a new mode starts a new draft.
  const confirmDraft = onConfirm as (draft: DateDraft) => void;
  const confirmsOnSelect = !!confirmOnSelect && mode === CALENDAR_MODE.single && display === PICKER_DISPLAY.calendar;
  // Inline, a range commits once both ends are picked; confirmOnSelect commits on its own.
  const commit = (next: DateDraft) => {
    if (isDraftReady(mode, next)) confirmDraft(next);
  };
  const [draft, setDraft] = useDraft<DateDraft>(value ?? getEmptyDraft(mode, display), visible, {
    resetKey: mode,
    commit: confirmsOnSelect ? undefined : commit,
  });
  const ready = isDraftReady(mode, draft);

  const confirm = () => {
    if (!ready) return;
    confirmDraft(draft);
    onClose();
  };

  const onCalendarChange = (next: DateDraft) => {
    setDraft(next);
    if (confirmsOnSelect) {
      confirmDraft(next);
      onClose();
    }
  };

  const selectionProps = {
    mode,
    value: draft,
    onValueChange: onCalendarChange,
  } as CalendarSelectionProps;

  return (
    <PickerSheet
      {...{ open: visible, onOpenChange: onClose, title, confirmLabel, cancelLabel, showCancel, presentation, sheetProps, theme }}
      onConfirm={confirmsOnSelect ? undefined : confirm}
      confirmDisabled={!ready}
    >
      {display === PICKER_DISPLAY.wheel ? (
        <SheetContent>
          <DateWheelPicker
            {...wheelProps}
            locale={calendarProps.locale}
            minDate={calendarProps.minDate}
            maxDate={calendarProps.maxDate}
            theme={theme}
            value={draft as Date}
            onValueChange={setDraft}
          />
        </SheetContent>
      ) : (
        <SheetContent compact>
          <Calendar {...calendarProps} {...selectionProps} theme={theme} />
        </SheetContent>
      )}
    </PickerSheet>
  );
};
