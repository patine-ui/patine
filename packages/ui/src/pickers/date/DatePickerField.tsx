import { useDrawnLocale } from '@/core/hooks/useDrawnLocale';
import { useLabels, useTheme } from '@/core/theme/ThemeProvider';
import { PickerField } from '@/overlays/sheet';
import { useFieldValue } from '@/overlays/sheet/hooks/useFieldValue';
import type { FieldValueProps } from '@/overlays/sheet/sheet.types';
import { getMessageId, splitFieldProps } from '@/overlays/sheet/sheet.utils';
import { CALENDAR_MODE } from '@/pickers/calendar/calendar.constants';
import { TypedDateField } from './components/TypedDateField';
import { DatePickerSheet } from './DatePickerSheet';
import { TYPED_PLACE } from './date.constants';
import type { DateDraft, DatePickerFieldProps, DatePickerSheetProps, TypedEntry } from './date.types';
import { dateForForm, formatDateValue } from './date.utils';
import { FieldTypingContext, useTypedPicker } from './hooks/useFieldTyping';

/** A field that opens a DatePickerSheet and shows the confirmed date, range or dates. One date, or a range, can be typed too. */
export const DatePickerField = (props: DatePickerFieldProps) => {
  const { field, sheet } = splitFieldProps(props);
  const v = useFieldValue(props as FieldValueProps<DateDraft>);
  const { mode } = props;
  const several = mode === CALENDAR_MODE.multiple || mode === CALENDAR_MODE.ranges;
  const locale = useDrawnLocale(props.locale);
  const words = useLabels();
  const theme = useTheme(props.theme);
  const { canType, typed, open, setOpen, enter, setEnter, status, inputId, panelId, describedBy } = useTypedPicker(props, v, locale);
  const placeholder = field.placeholder ?? words.select;
  const { problem } = typed;
  const form = v.form(dateForForm);
  const { onReset } = form;
  const line = {
    typed,
    locale,
    range: mode === CALENDAR_MODE.range,
    label: field.label ?? placeholder,
    required: field.required,
    disabled: field.disabled,
    autoComplete: props.autoComplete,
    renderChevron: field.renderChevron,
    open,
    theme,
    slots: field.styles,
  };
  return (
    <PickerField
      {...field}
      {...status}
      open={open}
      onOpenChange={setOpen}
      inputId={inputId}
      onClear={v.clear}
      {...form}
      onReset={
        onReset &&
        (() => {
          typed.cancel();
          onReset();
        })
      }
      {...(several && v.value === null ? { formValue: [] } : null)}
      displayValue={field.displayValue ?? formatDateValue((v.value ?? undefined) as DatePickerFieldProps['value'], locale)}
      renderTrigger={
        canType
          ? ({ open: show, displayValue, disabled }) => (
              <TypedDateField
                {...line}
                place={TYPED_PLACE.field}
                inputId={inputId}
                formName={field.name}
                displayValue={displayValue}
                placeholder={placeholder}
                disabled={disabled}
                error={status.error}
                describedBy={describedBy}
                onOpen={(into: TypedEntry) => {
                  setEnter(into);
                  show();
                }}
                onEnter={typed.commit}
                clearable={field.clearable}
                onClear={() => {
                  typed.cancel();
                  v.clear();
                }}
                testID={field.testID}
              />
            )
          : field.renderTrigger
      }
    >
      {(state) => (
        <FieldTypingContext.Provider
          value={
            canType
              ? {
                  typed,
                  messageId: panelId,
                  line: (
                    <TypedDateField
                      {...line}
                      place={TYPED_PLACE.over}
                      enter={enter}
                      error={problem}
                      describedBy={problem && getMessageId(panelId, problem)}
                      // The button that opened it closes it, as a press outside does.
                      onOpen={() => {
                        typed.leave();
                        state.onOpenChange(false);
                      }}
                      onEnter={() => {
                        const done = typed.commit();
                        if (done) state.onOpenChange(false);
                        return done;
                      }}
                    />
                  ),
                }
              : null
          }
        >
          <DatePickerSheet
            title={field.label}
            {...({ ...sheet, ...state, value: v.value, onConfirm: v.confirm } as DatePickerSheetProps)}
          />
        </FieldTypingContext.Provider>
      )}
    </PickerField>
  );
};
