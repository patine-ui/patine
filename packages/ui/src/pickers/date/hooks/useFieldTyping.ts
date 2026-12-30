import { createContext, type ReactNode, useContext, useId, useState } from 'react';

import { PLATFORM } from '@/core/core.constants';
import { useControllableState } from '@/core/hooks/useControllableState';
import { usePlatform } from '@/core/theme/ThemeProvider';
import type { useFieldValue } from '@/overlays/sheet/hooks/useFieldValue';
import { FIELD_PRESENTATION } from '@/overlays/sheet/sheet.constants';
import { getFieldMessage, getMessageId, resolveFieldPresentation } from '@/overlays/sheet/sheet.utils';
import { TYPED_ENTRY } from '@/pickers/date/date.constants';
import type { DateDraft, DatePickerFieldProps, DatePickerSheetProps, TypedEntry } from '@/pickers/date/date.types';
import { canTypeDate, getTypedRules } from '@/pickers/date/typed.utils';
import { type TypedDateState, useTypedDate } from './useTypedDate';

/** What a field that is typed in hands its sheet: the same text and date, and the line to draw over the field while it is open. */
interface FieldTyping {
  typed: TypedDateState;
  line: ReactNode;
  /** The `id` the line's `aria-describedby` points at */
  messageId: string;
}

export const FieldTypingContext = createContext<FieldTyping | null>(null);

export const useFieldTyping = () => useContext(FieldTypingContext);

/** A date field's own typing, on the web: whether it is typed in, and what it says under itself. */
export const useTypedPicker = (props: DatePickerFieldProps, value: ReturnType<typeof useFieldValue<DateDraft>>, locale?: string) => {
  const { clearable, error, helperText, renderTrigger, presentation = FIELD_PRESENTATION.auto } = props;
  const [open, setOpen] = useControllableState(props.open, props.defaultOpen ?? false, props.onOpenChange);
  const [enter, setEnter] = useState<TypedEntry>(TYPED_ENTRY.days);
  const id = useId();
  const dropdown = resolveFieldPresentation(presentation, usePlatform()) === FIELD_PRESENTATION.dropdown;
  const canType = usePlatform() === PLATFORM.web && dropdown && !renderTrigger && canTypeDate(props as DatePickerSheetProps);
  const typed = useTypedDate({
    ...getTypedRules(props as DatePickerSheetProps, locale),
    value: value.value,
    clearable,
    onCommit: (next) => (next ? value.confirm(next) : value.clear()),
  });
  // With the calendar open, what is wrong stands at the head of its panel: under the field it would be covered.
  const writing = canType && (typed.touched || !!typed.problem);
  const note = canType && !writing && !open ? typed.note : null;
  const status = {
    error: writing ? (open ? undefined : typed.problem) : note?.wrong ? note.text : error,
    helperText: note && !note.wrong ? note.text : helperText,
  };
  return {
    canType,
    typed,
    open,
    setOpen,
    enter,
    setEnter,
    status,
    inputId: canType ? id : undefined,
    panelId: `${id}-panel`,
    describedBy: getFieldMessage(status.error, status.helperText) && getMessageId(id, status.error),
  };
};
