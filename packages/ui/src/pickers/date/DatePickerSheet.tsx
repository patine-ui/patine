import { PICKER_DISPLAY } from '@/core/core.constants';
import { useLabels, useTheme } from '@/core/theme/ThemeProvider';
import { PickerSheet, useDraft } from '@/overlays/sheet';
import { SheetContent } from '@/overlays/sheet/SheetContent';
import { Calendar } from '@/pickers/calendar/Calendar';
import { CALENDAR_MODE } from '@/pickers/calendar/calendar.constants';
import type { CalendarSelectionProps } from '@/pickers/calendar/calendar.types';
import { CalendarViewContext } from '@/pickers/calendar/hooks/useCalendarView';
import { TypedHead } from './components/TypedHead';
import { DateWheelPicker } from './DateWheelPicker';
import type { DateDraft, DatePickerSheetProps } from './date.types';
import { getEmptyDraft, getSheetDisplay, isDraftReady } from './date.utils';
import { useSheetTyping } from './hooks/useSheetTyping';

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
    theme: themeProp,
    display: displayProp = PICKER_DISPLAY.calendar,
    wheelProps,
    confirmOnSelect,
    typeable: _typeable,
    autoComplete,
    mode = CALENDAR_MODE.single,
    value,
    onConfirm,
    ...calendarProps
  } = props;
  const words = useLabels();
  const theme = useTheme(themeProp);
  const onClose = () => onOpenChange?.(false);
  const display = getSheetDisplay(mode, displayProp);
  // The sheet holds whichever value shape the mode uses; `mode` ties value, draft and onConfirm together, so a new mode starts a new draft.
  const confirmDraft = onConfirm as (draft: DateDraft) => void;
  const confirmsOnSelect = !!confirmOnSelect && mode === CALENDAR_MODE.single && display === PICKER_DISPLAY.calendar;
  // Inline, a range commits once both ends are picked; confirmOnSelect commits on its own.
  const commit = (next: DateDraft) => {
    if (isDraftReady(mode, next)) confirmDraft(next);
  };
  const [picked, setPicked] = useDraft<DateDraft>(value ?? getEmptyDraft(mode, display), visible, {
    resetKey: mode,
    commit: confirmsOnSelect ? undefined : commit,
  });
  const typing = useSheetTyping(props);
  const { typed } = typing;
  const draft = typed ? (typed.draft ?? getEmptyDraft(mode, display)) : picked;
  const ready = typed ? typed.ready : isDraftReady(mode, draft);
  // Half a date is no reason to dim Done: pressing it says what is missing.
  const written = !!typed?.touched && typed.texts.some(Boolean);

  const enter = () => {
    const done = !!typed?.commit();
    if (done) onClose();
    return done;
  };
  const confirm = () => {
    if (written) return void enter();
    if (!ready) return;
    confirmDraft(draft);
    onClose();
  };

  const onCalendarChange = (next: DateDraft) => {
    setPicked(next);
    typed?.pick(next);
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
      {...{
        open: visible,
        onOpenChange: onClose,
        title,
        confirmLabel,
        cancelLabel,
        showCancel,
        presentation,
        sheetProps,
        theme: themeProp,
      }}
      onConfirm={confirmsOnSelect ? undefined : confirm}
      confirmDisabled={!ready && !written}
      overlay={typing.line}
      onPressOutside={
        typed
          ? () => {
              typed.leave();
              onClose();
            }
          : undefined
      }
    >
      {display === PICKER_DISPLAY.wheel ? (
        <SheetContent>
          <DateWheelPicker
            {...wheelProps}
            locale={calendarProps.locale}
            minDate={calendarProps.minDate}
            maxDate={calendarProps.maxDate}
            theme={themeProp}
            value={draft as Date}
            onValueChange={setPicked}
          />
        </SheetContent>
      ) : (
        <SheetContent compact>
          {typed ? (
            <TypedHead
              typed={typed}
              alone={!typing.line}
              messageId={typing.messageId}
              range={mode === CALENDAR_MODE.range}
              locale={typing.locale}
              label={typeof title === 'string' ? title : words.select}
              autoComplete={autoComplete}
              onEnter={enter}
              theme={theme}
            />
          ) : null}
          <CalendarViewContext.Provider value={typing.view}>
            <Calendar {...calendarProps} {...selectionProps} theme={themeProp} />
          </CalendarViewContext.Provider>
        </SheetContent>
      )}
    </PickerSheet>
  );
};
